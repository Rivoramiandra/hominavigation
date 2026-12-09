
from django.contrib.gis.db import models


class Service(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.PointField(srid=3857, null=True, blank=True)
    nom = models.TextField(null=True, blank=True)
    code_batiment = models.TextField(null=True, blank=True)
    niveau = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'services'
        managed = False
        verbose_name = 'Service'
        verbose_name_plural = 'Services'

    def __str__(self):
        return self.nom or f"Service {self.fid}"


class Batiment(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.PolygonField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = '"Batiments"'
        managed = False

    def __str__(self):
        return self.nom or f"Bâtiment {self.fid}"


class EspaceVert(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.PolygonField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'Espacevert'
        managed = False

    def __str__(self):
        return self.nom or f"Espace vert {self.fid}"


class Parking(models.Model):
    fid = models.BigIntegerField(primary_key=True)
    geometry = models.PolygonField(srid=3857, null=True, blank=True)
    nom = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'Parking'
        managed = False

    def __str__(self):
        return self.nom or f"Parking {self.fid}"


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
