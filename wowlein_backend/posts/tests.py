from django.test import TestCase
from .models import LanguageQuestion
from accounts.models import CustomUser

class LanguageQuestionModelTest(TestCase):

    def setUp(self):
        self.user = CustomUser.objects.create_user(
            email='testuser@example.com',
            password='testpassword',
            full_name='Test User',
            preferred_language='English',
            reputation_score=0,
            is_verified_helper=False
        )
        self.question = LanguageQuestion.objects.create(
            user=self.user,
            source_language='English',
            target_language='Spanish',
            text_content='What is the translation of hello?',
            audio_file=None,
            status='open'
        )

    def test_language_question_creation(self):
        self.assertEqual(self.question.user, self.user)
        self.assertEqual(self.question.source_language, 'English')
        self.assertEqual(self.question.target_language, 'Spanish')
        self.assertEqual(self.question.text_content, 'What is the translation of hello?')
        self.assertEqual(self.question.status, 'open')

    def test_language_question_str(self):
        self.assertEqual(str(self.question), 'What is the translation of hello?')