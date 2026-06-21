from rest_framework import serializers


class HealthOkSerializer(serializers.Serializer):
    status = serializers.CharField()
    database = serializers.CharField()


class HealthErrorSerializer(serializers.Serializer):
    status = serializers.CharField()
    database = serializers.CharField()


class ApiV1RootSerializer(serializers.Serializer):
    api = serializers.CharField()
    status = serializers.CharField()
