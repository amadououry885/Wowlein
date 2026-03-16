import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import DevTestPanel from "./components/DevTestPanel";
import AdminUploadVideoPage from "./pages/AdminUploadVideoPage";
import AskQuestionPage from "./pages/AskQuestionPage";
import LanguageFeedPage from "./pages/LanguageFeedPage";
import LanguageVideosPage from "./pages/LanguageVideosPage";
import VocabularyPage from "./pages/VocabularyPage";
import VocabularyDetailPage from "./pages/VocabularyDetailPage";
import LandingPage from "./pages/LandingPage";
import QuestionDetailPage from "./pages/QuestionDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ask" element={<AskQuestionPage />} />
        <Route path="/languages/:language" element={<LanguageFeedPage defaultTab="questions" />} />
        <Route path="/languages/:language/learn" element={<LanguageFeedPage defaultTab="learn" />} />
        <Route path="/languages/:language/videos" element={<LanguageVideosPage />} />
        <Route path="/languages/:language/vocabulary" element={<VocabularyPage />} />
        <Route path="/languages/:language/vocabulary/:id" element={<VocabularyDetailPage />} />
        <Route path="/questions/:id" element={<QuestionDetailPage />} />
        <Route path="/admin/upload-video" element={<AdminUploadVideoPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DevTestPanel />
    </BrowserRouter>
  );
}
