from rest_framework.permissions import BasePermission

from accounts.models import UserRole

from .models import Language


class IsLanguageAdminOrSuperAdmin(BasePermission):
    message = "Only the assigned language admin or a super admin can create this content."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        if user.is_superuser or user.role == UserRole.SUPER_ADMIN:
            return True

        if user.role != UserRole.LANGUAGE_ADMIN:
            return False

        language_value = (request.data.get("language") or "").strip()
        if not language_value:
            return False

        return Language.objects.filter(name__iexact=language_value, admin_id=user.id).exists() or Language.objects.filter(
            slug__iexact=language_value,
            admin_id=user.id,
        ).exists()
