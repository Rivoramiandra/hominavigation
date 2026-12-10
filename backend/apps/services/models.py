
from django.contrib.gis.db import models


# ============================================================
# SERVICES
# ============================================================

class Service(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.PointField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)
    abr = models.CharField(max_length=255, null=True, blank=True)
    niveau = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'services'
        managed = False
        verbose_name = 'Service'
        verbose_name_plural = 'Services'

    def __str__(self):
        return self.nom or f"Service {self.fid}"


# ============================================================
# BATIMENTS
# ============================================================

class Batiment(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.MultiPolygonField(srid=3857, null=True, blank=True)
    numero = models.CharField(max_length=255, null=True, blank=True)
    categorie = models.CharField(max_length=255, null=True, blank=True)
    teinte = models.CharField(max_length=255, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)
    nb_etages = models.BigIntegerField(null=True, blank=True)

    class Meta:
        db_table = 'batiments'
        managed = False
        verbose_name = 'Bâtiment'
        verbose_name_plural = 'Bâtiments'

    def __str__(self):
        return self.nom or f"Bâtiment {self.fid}"


# ============================================================
# BORDURES DES ROUTES
# ============================================================

class BordureRoute(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.LineStringField(srid=3857, null=True, blank=True)

    class Meta:
        db_table = 'bordureroute'
        managed = False
        verbose_name = 'Bordure de route'
        verbose_name_plural = 'Bordures de routes'

    def __str__(self):
        return f"Bordure de route {self.fid}"


# ============================================================
# ENCEINTE
# ============================================================

class Enceinte(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.PolygonField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'enceinte'
        managed = False
        verbose_name = 'Enceinte'
        verbose_name_plural = 'Enceintes'

    def __str__(self):
        return self.nom or f"Enceinte {self.fid}"


# ============================================================
# ITINERAIRES
# ============================================================

class Itineraire(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.LineStringField(srid=3857, null=True, blank=True)

    class Meta:
        db_table = 'itineraire'
        managed = False
        verbose_name = 'Itinéraire'
        verbose_name_plural = 'Itinéraires'

    def __str__(self):
        return f"Itinéraire {self.fid}"


# ============================================================
# JARDINS
# ============================================================

class Jardin(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.PolygonField(srid=3857, null=True, blank=True)
    type = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'jardin'
        managed = False
        verbose_name = 'Jardin'
        verbose_name_plural = 'Jardins'

    def __str__(self):
        return self.type or f"Jardin {self.fid}"


# ============================================================
# LIMITES
# ============================================================

class Limite(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.LineStringField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'limite'
        managed = False
        verbose_name = 'Limite'
        verbose_name_plural = 'Limites'

    def __str__(self):
        return self.nom or f"Limite {self.fid}"


# ============================================================
# PARKINGS
# ============================================================

class Parking(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.PolygonField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)
    type = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'parking'
        managed = False
        verbose_name = 'Parking'
        verbose_name_plural = 'Parkings'

    def __str__(self):
        return self.nom or f"Parking {self.fid}"


# ============================================================
# ROUTES
# ============================================================

class Route(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geom = models.PolygonField(srid=3857, null=True, blank=True)
    type = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'routes'
        managed = False
        verbose_name = 'Route'
        verbose_name_plural = 'Routes'

    def __str__(self):
        return self.type or f"Route {self.fid}"
