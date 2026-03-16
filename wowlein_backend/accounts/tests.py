from django.test import TestCase
from django.urls import reverse
from .models import CustomUser

class CustomUserTests(TestCase):

    def setUp(self):
        self.user = CustomUser.objects.create_user(
            email='testuser@example.com',
            password='testpassword',
            full_name='Test User',
            preferred_language='English',
            reputation_score=0,
            is_verified_helper=False
        )

    def test_user_creation(self):
        self.assertEqual(self.user.email, 'testuser@example.com')
        self.assertEqual(self.user.full_name, 'Test User')
        self.assertEqual(self.user.preferred_language, 'English')
        self.assertFalse(self.user.is_verified_helper)

    def test_user_login(self):
        response = self.client.post(reverse('login'), {
            'email': 'testuser@example.com',
            'password': 'testpassword'
        })
        self.assertEqual(response.status_code, 200)

    def test_user_profile_retrieval(self):
        self.client.login(email='testuser@example.com', password='testpassword')
        response = self.client.get(reverse('profile', kwargs={'pk': self.user.pk}))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Test User')