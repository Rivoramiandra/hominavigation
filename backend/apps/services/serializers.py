
from rest_framework import serializers
from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    geometry = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'fid',
            'nom',
            'code_batiment',
            'niveau',
            'geometry',
        ]

    def get_geometry(self, obj):
        if not obj.geometry:
            return None

        # Copier la géométrie pour ne pas modifier celle provenant de la base
        geometry = obj.geometry.clone()

        # Transformer les coordonnées de EPSG:3857 vers EPSG:4326
        geometry.transform(4326)

        return {
            "type": "Point",
            "coordinates": [
                geometry.x,
                geometry.y
            ]
        }
