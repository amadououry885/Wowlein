from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import CustomUser


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = CustomUser
        fields = (
            "id",
            "email",
            "password",
            "full_name",
            "preferred_language",
            "role",
            "reputation_score",
            "is_verified_helper",
            "created_at",
        )
        read_only_fields = ("id", "role", "reputation_score", "is_verified_helper", "created_at")

    def create(self, validated_data):
        password = validated_data.pop("password")
        return CustomUser.objects.create_user(password=password, **validated_data)


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        request = self.context.get("request")
        email = attrs.get("email")
        password = attrs.get("password")

        user = authenticate(request=request, email=email, password=password)
        if user is None:
            user = authenticate(request=request, username=email, password=password)

        if user is None or not user.is_active:
            raise serializers.ValidationError("Invalid credentials.")

        attrs["user"] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    managed_languages = serializers.SerializerMethodField()

    def get_managed_languages(self, obj):
        return [
            {"name": language.name, "slug": language.slug}
            for language in obj.managed_languages.all().order_by("name")
        ]

    class Meta:
        model = CustomUser
        fields = (
            "id",
            "email",
            "full_name",
            "preferred_language",
            "role",
            "reputation_score",
            "is_verified_helper",
            "managed_languages",
            "created_at",
        )
        read_only_fields = (
            "id",
            "email",
            "role",
            "reputation_score",
            "is_verified_helper",
            "managed_languages",
            "created_at",
        )
