from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from posts import views as post_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/languages/', post_views.ListLanguageAPIView.as_view(), name='api-language-list'),
    path('api/videos/', post_views.ListLanguageVideoAPIView.as_view(), name='api-video-list'),
    path('api/videos/upload/', post_views.CreateLanguageVideoAPIView.as_view(), name='api-video-upload'),
    path('api/videos/<int:pk>/', post_views.LanguageVideoDetailAPIView.as_view(), name='api-video-detail'),
    path('api/lessons/', post_views.ListLessonAPIView.as_view(), name='api-lesson-list'),
    path('api/progress/<str:language>/', post_views.LanguageProgressDetailAPIView.as_view(), name='api-progress-detail'),
    path('api/progress/lesson-complete/', post_views.ProgressLessonCompleteAPIView.as_view(), name='api-progress-lesson-complete'),
    path('api/progress/vocab-learn/', post_views.ProgressVocabularyLearnAPIView.as_view(), name='api-progress-vocab-learn'),
    path('api/progress/audio-track/', post_views.ProgressAudioTrackAPIView.as_view(), name='api-progress-audio-track'),
    path('api/vocabulary/', post_views.ListVocabularyItemAPIView.as_view(), name='api-vocabulary-list'),
    path('api/vocabulary/create/', post_views.CreateVocabularyItemAPIView.as_view(), name='api-vocabulary-create'),
    path('api/vocabulary/<int:pk>/', post_views.VocabularyItemDetailAPIView.as_view(), name='api-vocabulary-detail'),
    path('api/posts/', include('posts.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += [
        path('api/dev/mock-data/seed/', post_views.DevSeedMockDataAPIView.as_view(), name='api-dev-seed-mock-data'),
        path('api/dev/progress/simulate/', post_views.DevSimulateProgressAPIView.as_view(), name='api-dev-simulate-progress'),
    ]