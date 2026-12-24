import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import VideoPlayer from './components/VideoPlayer';
import ImportVideoModal from './components/ImportVideoModal';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Library from './pages/Library';
import WatchLater from './pages/WatchLater';
import Favourites from './pages/Favourites';
import Playlists from './pages/Playlists';
import Academics from './pages/Academics';
import EducationNews from './pages/EducationNews';
import Settings from './pages/Settings';
import { useCategories } from './hooks/useCategories';
import { useVideos } from './hooks/useVideos';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const {
    categories,
    addCategory,
    renameCategory,
    toggleCategoryVisibility,
    removeCategory,
    addSubcategory,
    removeSubcategory,
    resetCategories,
  } = useCategories();

  const {
    videos,
    playlists,
    settings,
    setSettings,
    savedIds,
    saveVideo,
    removeVideo,
    updateVideo,
    toggleWatchLater,
    toggleFavourite,
    toggleWatched,
    markRecentlyWatched,
    createPlaylist,
    deletePlaylist,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    reloadFromStorage,
  } = useVideos();

  const theme = ['light', 'christmas'].includes(settings.theme) ? settings.theme : 'dark';

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'christmas');
    root.classList.add(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme:
        prev.theme === 'dark'
          ? 'light'
          : prev.theme === 'light'
            ? 'christmas'
            : 'dark',
    }));
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const handlePlayVideo = (video) => {
    const vid = video.videoId || video.id;
    const savedVersion = videos.find((v) => (v.videoId || v.id) === vid);
    const target = savedVersion || video;
    if (savedVersion) {
      markRecentlyWatched(savedVersion);
    }
    setActiveVideo(target);
  };

  // Keep activeVideo synced with latest state (notes, watched, favourite, etc.)
  const currentActiveVideo = activeVideo
    ? videos.find((v) => (v.videoId || v.id) === (activeVideo.videoId || activeVideo.id)) ||
      activeVideo
    : null;

  const sharedVideoProps = {
    videos,
    playlists,
    categories,
    savedIds,
    apiKey: settings.youtubeApiKey,
    videoLanguage: settings.videoLanguage || 'both',
    searchQuery,
    onPlay: handlePlayVideo,
    onSave: saveVideo,
    onRemove: removeVideo,
    onToggleWatchLater: toggleWatchLater,
    onToggleFavourite: toggleFavourite,
    onToggleWatched: toggleWatched,
    onAddToPlaylist: addVideoToPlaylist,
    onOpenImportModal: () => setImportModalOpen(true),
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--surface-ground)] text-[var(--text-primary)] flex flex-col">
        <Header
          onToggleSidebar={handleToggleSidebar}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenImportModal={() => setImportModalOpen(true)}
          hasApiKey={Boolean(settings.youtubeApiKey)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <div className="flex flex-1 min-w-0">
          <Sidebar
            isOpen={sidebarOpen}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            categories={categories}
          />

          <main className="flex-1 min-w-0 px-4 sm:px-6 pt-4">
            <Routes>
              <Route path="/" element={<Home {...sharedVideoProps} />} />
              <Route path="/explore" element={<Explore {...sharedVideoProps} />} />
              <Route path="/library" element={<Library {...sharedVideoProps} />} />
              <Route path="/watch-later" element={<WatchLater {...sharedVideoProps} />} />
              <Route path="/favourites" element={<Favourites {...sharedVideoProps} />} />
              <Route
                path="/playlists"
                element={
                  <Playlists
                    {...sharedVideoProps}
                    onCreatePlaylist={createPlaylist}
                    onDeletePlaylist={deletePlaylist}
                    onRemoveFromPlaylist={removeVideoFromPlaylist}
                  />
                }
              />
              <Route
                path="/academics"
                element={<Academics {...sharedVideoProps} settings={settings} />}
              />
              <Route path="/news" element={<EducationNews />} />
              <Route
                path="/settings"
                element={
                  <Settings
                    settings={settings}
                    setSettings={setSettings}
                    categories={categories}
                    onAddCategory={addCategory}
                    onRenameCategory={renameCategory}
                    onToggleCategoryVisibility={toggleCategoryVisibility}
                    onRemoveCategory={removeCategory}
                    onAddSubcategory={addSubcategory}
                    onRemoveSubcategory={removeSubcategory}
                    onResetCategories={resetCategories}
                    onReloadFromStorage={reloadFromStorage}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Video Player Modal (Hybrid / Vidstack) */}
        {currentActiveVideo && (
          <VideoPlayer
            video={currentActiveVideo}
            categories={categories}
            playlists={playlists}
            playerMode={settings.playerMode || 'hybrid'}
            isSaved={savedIds.has(currentActiveVideo.videoId || currentActiveVideo.id)}
            onClose={() => setActiveVideo(null)}
            onSave={saveVideo}
            onRemove={removeVideo}
            onUpdateVideo={updateVideo}
            onToggleWatchLater={toggleWatchLater}
            onToggleFavourite={toggleFavourite}
            onToggleWatched={toggleWatched}
            onAddToPlaylist={addVideoToPlaylist}
          />
        )}

        {/* Manual YouTube URL Import Modal */}
        <ImportVideoModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onSaveVideo={saveVideo}
          categories={categories}
          apiKey={settings.youtubeApiKey}
        />
      </div>
    </BrowserRouter>
  );
}
