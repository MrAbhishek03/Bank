from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from Api.models import UserToken


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Custom JWT serializer that includes user details and role info
    in both token payload and response.
    """

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Include custom claims (extra fields inside JWT)
        token['email'] = user.email
        token['role'] = user.role  # direct from your user.role field
        token['name'] = user.get_full_name() if hasattr(user, 'get_full_name') else user.full_name

        return token

    def validate(self, attrs):
        """
        Customize response data when user logs in.
        """
        data = super().validate(attrs)

        # add extra user info in response
        data['user'] = {
            "id": self.user.id,
            "name": getattr(self.user, 'name', self.user.full_name),
            "email": self.user.email,
            "adhar": getattr(self.user, 'national_id', None),
            "role": self.user.role,  # use your defined role choices
        }

        UserToken.objects.update_or_create(
            
            user=self.user,
            defaults={
                "access": data.get("access"),
                "refresh": data.get("refresh"),
            }
        )

        return data
