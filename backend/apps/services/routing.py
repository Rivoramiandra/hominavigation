
import math

import networkx as nx

from django.db import connection
from django.contrib.gis.geos import GEOSGeometry, LineString

from .models import Service


# Distance maximale autorisée entre un point et le réseau (en mètres).
MAX_SNAP_DISTANCE = 1.0


def coord_key(x, y):
    """Normalise les coordonnées pour identifier les nœuds."""
    return (round(float(x), 3), round(float(y), 3))


def get_start_point():
    """
    Récupère automatiquement le premier point de l'itinéraire fid=1.
    Les coordonnées sont stockées en EPSG:3857 dans PostgreSQL.
    """

    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT ST_AsText(ST_StartPoint(geometry))
            FROM itineraire
            WHERE fid = 1
              AND geometry IS NOT NULL
        """)

        row = cursor.fetchone()

    if not row or not row[0]:
        raise ValueError(
            "Impossible de trouver le point de départ "
            "de l'itinéraire fid=1."
        )

    return GEOSGeometry(row[0], srid=3857)


def get_network_graph():
    """
    Récupère les itinéraires PostGIS et construit un graphe.
    ST_Node découpe les intersections entre les lignes.
    """

    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT ST_AsText(
                ST_Node(ST_Collect(geometry))
            )
            FROM itineraire
            WHERE geometry IS NOT NULL
        """)

        row = cursor.fetchone()

    if not row or not row[0]:
        raise ValueError("Aucun itinéraire disponible dans PostGIS.")

    network = GEOSGeometry(row[0], srid=3857)
    graph = nx.Graph()

    def extract_lines(geometry):
        if geometry.geom_type == "LineString":
            yield list(geometry.coords)

        elif hasattr(geometry, "__iter__"):
            for part in geometry:
                yield from extract_lines(part)

    for coordinates in extract_lines(network):
        for i in range(len(coordinates) - 1):
            x1, y1 = coordinates[i][:2]
            x2, y2 = coordinates[i + 1][:2]

            node1 = coord_key(x1, y1)
            node2 = coord_key(x2, y2)

            if node1 == node2:
                continue

            distance = math.dist(node1, node2)

            graph.add_edge(
                node1,
                node2,
                weight=distance,
            )

    if graph.number_of_nodes() == 0:
        raise ValueError("Impossible de construire le réseau.")

    return graph


def attach_point(graph, point):
    """
    Raccorde un point au segment le plus proche.
    Le segment est découpé au niveau de la projection.
    """

    best = None

    for u, v in list(graph.edges()):
        ax, ay = u
        bx, by = v
        px, py = point.x, point.y

        dx = bx - ax
        dy = by - ay

        length_squared = dx * dx + dy * dy

        if length_squared == 0:
            continue

        t = (
            ((px - ax) * dx + (py - ay) * dy)
            / length_squared
        )

        t = max(0.0, min(1.0, t))

        projected_x = ax + t * dx
        projected_y = ay + t * dy

        distance = math.dist(
            (px, py),
            (projected_x, projected_y),
        )

        if best is None or distance < best[0]:
            best = (
                distance,
                u,
                v,
                coord_key(projected_x, projected_y),
            )

    if best is None:
        raise ValueError("Aucun segment disponible.")

    distance, u, v, projected_node = best

    if distance > MAX_SNAP_DISTANCE:
        raise ValueError(
            f"Point non raccordé au réseau : "
            f"{distance:.2f} mètres."
        )

    if not graph.has_node(projected_node):
        graph.remove_edge(u, v)

        graph.add_edge(
            u,
            projected_node,
            weight=math.dist(u, projected_node),
        )

        graph.add_edge(
            projected_node,
            v,
            weight=math.dist(projected_node, v),
        )

    point_node = coord_key(point.x, point.y)

    if point_node != projected_node:
        graph.add_edge(
            point_node,
            projected_node,
            weight=distance,
        )

    return point_node


def calculate_route(service_id):
    """
    Calcule le plus court chemin entre le premier point
    de l'itinéraire fid=1 et le service demandé.
    """

    try:
        service = Service.objects.get(fid=service_id)

    except Service.DoesNotExist:
        raise ValueError("Service introuvable.")

    if not service.geometry:
        raise ValueError(
            "Le service ne possède pas de position GPS."
        )

    # Construction du réseau.
    graph = get_network_graph()

    # Départ : premier point de l'itinéraire fid=1.
    start_point = get_start_point()

    # Arrivée : position du service.
    end_point = service.geometry.clone()

    if end_point.srid != 3857:
        end_point.transform(3857)

    # Raccordement des deux points au réseau.
    start_node = attach_point(graph, start_point)
    end_node = attach_point(graph, end_point)

    try:
        path = nx.shortest_path(
            graph,
            source=start_node,
            target=end_node,
            weight="weight",
            method="dijkstra",
        )

        distance = nx.shortest_path_length(
            graph,
            source=start_node,
            target=end_node,
            weight="weight",
            method="dijkstra",
        )

    except nx.NetworkXNoPath:
        raise ValueError(
            "Aucun itinéraire disponible entre l'entrée "
            "et ce service."
        )

    # Création de la géométrie de l'itinéraire.
    route_geometry = LineString(
        path,
        srid=3857,
    )

    # Conversion en longitude / latitude pour MapLibre.
    route_geometry.transform(4326)

    return {
        "service_id": service.fid,
        "service_nom": service.nom,
        "distance_metres": round(distance, 2),
        "geometry": route_geometry.geojson,
    }
