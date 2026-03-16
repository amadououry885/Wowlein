from django.urls import path
from . import views

urlpatterns = [
    path('languages/', views.ListLanguageAPIView.as_view(), name='language-list'),
    path('questions/create/', views.CreateQuestionAPIView.as_view(), name='question-create'),
    path('questions/', views.ListQuestionAPIView.as_view(), name='question-list'),
    path('questions/<int:pk>/', views.QuestionDetailView.as_view(), name='question-detail'),
    path('questions/<int:pk>/answer/', views.CreateAnswerAPIView.as_view(), name='answer-create'),
    path('questions/<int:pk>/answers/', views.ListAnswersAPIView.as_view(), name='answer-list'),
    path('answers/<int:pk>/vote/', views.VoteAnswerAPIView.as_view(), name='answer-vote'),
    path('answers/<int:pk>/mark-best/', views.MarkBestAnswerAPIView.as_view(), name='answer-mark-best'),
    path('videos/', views.ListLanguageVideoAPIView.as_view(), name='video-list'),
    path('videos/create/', views.CreateLanguageVideoAPIView.as_view(), name='video-create'),
    path('videos/<int:pk>/', views.LanguageVideoDetailAPIView.as_view(), name='video-detail'),
    path('lessons/', views.ListLessonAPIView.as_view(), name='lesson-list'),
    path('progress/<str:language>/', views.LanguageProgressDetailAPIView.as_view(), name='progress-detail'),
    path('progress/lesson-complete/', views.ProgressLessonCompleteAPIView.as_view(), name='progress-lesson-complete'),
    path('progress/vocab-learn/', views.ProgressVocabularyLearnAPIView.as_view(), name='progress-vocab-learn'),
    path('progress/audio-track/', views.ProgressAudioTrackAPIView.as_view(), name='progress-audio-track'),
    path('vocabulary/', views.ListVocabularyItemAPIView.as_view(), name='vocabulary-list'),
    path('vocabulary/create/', views.CreateVocabularyItemAPIView.as_view(), name='vocabulary-create'),
    path('vocabulary/<int:pk>/', views.VocabularyItemDetailAPIView.as_view(), name='vocabulary-detail'),
]