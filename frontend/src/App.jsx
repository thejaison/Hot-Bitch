
import { useEffect, useMemo, useRef, useState } from "react";
import exploreSelectedIcon from "./assets/exploreafterclick.png";
import exploreIcon from "./assets/explorebeforeclick.png";
import historySelectedIcon from "./assets/historyafterclick.png";
import historyIcon from "./assets/historybeforeclick.png";
import homeSelectedIcon from "./assets/homebuttonafterclicked.png";
import homeIcon from "./assets/homebuttonbeforeclicked.png";
import librarySelectedIcon from "./assets/libraryafterclick.png";
import libraryIcon from "./assets/librarybeforeclick.png";
import brandLogo from "./assets/logo.png";
import brandLoopVideo from "./assets/gifvideo.mp4";
import searchIcon from "./assets/searchicon.png";
import subscriptionSelectedIcon from "./assets/subscruiptionafterclick.png";
import subscriptionIcon from "./assets/subscriptionbeforeclick.png";
import trendingIcon from "./assets/trending.png";
import "./App.css";

const videoFiles = [
  "/videos/video1.mov",
  "/videos/video2.mov",
  "/videos/video3.mp4",
  "/videos/video4.mp4",
  "/videos/video5.mp4",
];

const videos = videoFiles.map((src, index) => ({
  id: index + 1,
  title: `Sample Video ${index + 1}`,
  creator: "Keep It A HotBitch",
  views: `${Number(((index + 1) * 1.2).toFixed(1))}K views`,
  src,
}));

const getVideoFromUrl = (availableVideos = videos) => {
  const videoId = new URLSearchParams(window.location.search).get("video");
  return availableVideos.find((video) => String(video.id) === videoId) ?? null;
};

function VideoCard({ video, onSelect, duration }) {
  const videoRef = useRef(null);

  const playPreview = () => {
    const player = videoRef.current;

    if (!player) {
      return;
    }

    player.muted = true;
    player.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Unable to play video preview.", error);
      }
    });
  };

  const pausePreview = () => {
    videoRef.current?.pause();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(video);
    }
  };

  return (
    <article
      className="video-card"
      onClick={() => onSelect(video)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Play ${video.title}`}
    >
      <div
        className="video-container"
        onMouseEnter={playPreview}
        onMouseLeave={pausePreview}
      >
        <video
          ref={videoRef}
          src={video.src}
          preload="none"
          muted
          loop
          playsInline
        />
        <span className="video-duration">{duration}</span>
        <span className="preview-play" aria-hidden="true">▶</span>
      </div>

      <div className="video-info">
        <div className="video-title-row">
          <span className="video-hd">HD</span>
          <h3>{video.title}</h3>
          <span className="video-menu-button" aria-hidden="true">⋮</span>
        </div>
        <p>{video.creator} · {video.views}</p>
      </div>
    </article>
  );
}

function CreatorPage({ channel, uploadedVideos, onCreateChannel, onUploadVideo, onBack }) {
  const [channelName, setChannelName] = useState("");
  const [userId, setUserId] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoFile, setVideoFile] = useState(null);

  const handleProfileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfileImage(file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleCreateChannel = (event) => {
    event.preventDefault();
    onCreateChannel({
      name: channelName.trim(),
      userId: userId.trim(),
      profileImageUrl: profilePreview,
    });
  };

  const handleUploadVideo = (event) => {
    event.preventDefault();
    if (!videoFile) {
      return;
    }

    onUploadVideo({
      title: videoTitle.trim() || videoFile.name,
      file: videoFile,
    });
    setVideoTitle("");
    setVideoFile(null);
    event.currentTarget.reset();
  };

  return (
    <main className="creator-page">
      <button className="back-home" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to Home
      </button>

      <div className="creator-heading">
        <p>CREATOR STUDIO</p>
        <h1>{channel ? `${channel.name}’s channel` : "Create your channel"}</h1>
        <span>Set up your creator profile and manage your videos.</span>
      </div>

      {!channel ? (
        <form className="channel-setup-card" onSubmit={handleCreateChannel}>
          <div className="profile-upload">
            {profilePreview ? (
              <img src={profilePreview} alt="Profile preview" />
            ) : (
              <span aria-hidden="true">+</span>
            )}
            <label htmlFor="channel-profile">Upload profile photo</label>
            <input
              id="channel-profile"
              type="file"
              accept="image/*"
              onChange={handleProfileChange}
            />
            {profileImage && <small>{profileImage.name}</small>}
          </div>

          <label className="creator-field">
            Channel name
            <input
              type="text"
              value={channelName}
              onChange={(event) => setChannelName(event.target.value)}
              placeholder="Your channel name"
              required
              maxLength={60}
            />
          </label>
          <label className="creator-field">
            User ID
            <input
              type="text"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder="Choose a unique user ID"
              required
              maxLength={30}
              pattern="[A-Za-z0-9._-]+"
              title="Use letters, numbers, periods, underscores, or hyphens."
            />
          </label>
          <button className="creator-primary-button" type="submit">Create channel</button>
          <p className="creator-local-note">This demo keeps your channel in this session only.</p>
        </form>
      ) : (
        <div className="creator-layout">
          <aside className="creator-sidebar">
            {channel.profileImageUrl ? (
              <img className="creator-avatar" src={channel.profileImageUrl} alt="" />
            ) : (
              <span className="creator-avatar creator-avatar-fallback" aria-hidden="true">
                {channel.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <h2>{channel.name}</h2>
            <p>@{channel.userId}</p>
            <div className="creator-stat">
              <strong>{uploadedVideos.length}</strong>
              <span>Videos</span>
            </div>
          </aside>

          <div className="creator-main">
            <form className="upload-panel" onSubmit={handleUploadVideo}>
              <div>
                <p className="creator-section-eyebrow">YOUR CONTENT</p>
                <h2>Upload a video</h2>
                <p>Add a video to your channel library.</p>
                <p className="creator-local-note">Files are previewed locally and cleared when you refresh.</p>
              </div>
              <label className="creator-field">
                Video title
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(event) => setVideoTitle(event.target.value)}
                  placeholder="Give your video a title"
                  maxLength={100}
                />
              </label>
              <label className="video-file-picker">
                <span aria-hidden="true">＋</span>
                <strong>{videoFile ? videoFile.name : "Choose a video file"}</strong>
                <small>MP4, MOV, WebM, or another video format</small>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)}
                  required
                />
              </label>
              <button className="creator-primary-button" type="submit" disabled={!videoFile}>
                Upload video
              </button>
            </form>

            <section className="creator-library">
              <div className="creator-library-heading">
                <div>
                  <p className="creator-section-eyebrow">CHANNEL LIBRARY</p>
                  <h2>Your videos</h2>
                </div>
                <span>{uploadedVideos.length} videos</span>
              </div>
              {uploadedVideos.length ? (
                <div className="creator-video-grid">
                  {uploadedVideos.map((video) => (
                    <article className="creator-video-card" key={video.id}>
                      <video src={video.src} controls preload="metadata" />
                      <div>
                        <h3>{video.title}</h3>
                        <p>{video.fileName}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="creator-empty-state">
                  <span aria-hidden="true">▶</span>
                  <h3>Your channel is ready for its first video</h3>
                  <p>Choose a video file above to add it to your channel library.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState(getVideoFromUrl);
  const [subscribed, setSubscribed] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [shareMessage, setShareMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [creatorPageOpen, setCreatorPageOpen] = useState(false);
  const [channel, setChannel] = useState(null);
  const [uploadedVideos, setUploadedVideos] = useState([]);
  const [banners, setBanners] = useState([]);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [pendingBanners, setPendingBanners] = useState([]);
  const [bannerVideoSelections, setBannerVideoSelections] = useState({});
  const [bannerMessage, setBannerMessage] = useState("");
  const [activeSection, setActiveSection] = useState("home");
  const availableVideos = useMemo(
    () => [
      ...videos,
      ...uploadedVideos.map((video) => ({
        ...video,
        creator: channel?.name ?? "Your channel",
        views: "New upload",
      })),
    ],
    [uploadedVideos, channel]
  );
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredVideos = availableVideos.filter((video) =>
    `${video.title} ${video.creator}`.toLowerCase().includes(normalizedSearchQuery)
  );

  useEffect(() => {
    if (banners.length < 2) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveBannerIndex((current) => (current + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [banners.length]);

  useEffect(() => {
    const syncVideoFromUrl = () => {
      setSelectedVideo(getVideoFromUrl(availableVideos));
      setReaction(null);
      setShareMessage("");
    };

    window.addEventListener("popstate", syncVideoFromUrl);
    return () => window.removeEventListener("popstate", syncVideoFromUrl);
  }, [availableVideos]);

  const selectVideo = (video) => {
    window.history.pushState({ videoId: video.id }, "", `?video=${video.id}`);
    setSelectedVideo(video);
    setSearchQuery("");
    setReaction(null);
    setShareMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addUploadedVideo = ({ title, file }) => {
    setUploadedVideos((current) => [
      ...current,
      {
        id: `${Date.now()}-${file.name}`,
        title,
        fileName: file.name,
        src: URL.createObjectURL(file),
      },
    ]);
  };

  const addBanners = (event) => {
    const files = Array.from(event.currentTarget.files ?? []);
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));

    if (imageFiles.length !== files.length) {
      setBannerMessage("Please choose image files for your banners.");
    } else {
      setBannerMessage("");
    }

    if (imageFiles.length) {
      const nextBanners = imageFiles.map((file, index) => ({
          id: `${Date.now()}-${index}-${file.name}`,
          name: file.name,
          src: URL.createObjectURL(file),
        }));

      setPendingBanners(nextBanners);
      setBannerVideoSelections(
        Object.fromEntries(nextBanners.map((banner) => [banner.id, ""]))
      );
    }

    event.currentTarget.value = "";
  };

  const savePendingBanners = (event) => {
    event.preventDefault();
    setBanners((current) => [
      ...current,
      ...pendingBanners.map((banner) => ({
        ...banner,
        videoId: bannerVideoSelections[banner.id],
      })),
    ]);
    setPendingBanners([]);
    setBannerVideoSelections({});
  };

  const cancelPendingBanners = () => {
    pendingBanners.forEach((banner) => URL.revokeObjectURL(banner.src));
    setPendingBanners([]);
    setBannerVideoSelections({});
  };

  const changeBanner = (direction) => {
    setActiveBannerIndex((current) =>
      (current + direction + banners.length) % banners.length
    );
  };

  const updateSearchQuery = (event) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (selectedVideo && query.trim()) {
      window.history.pushState({}, "", window.location.pathname);
      setSelectedVideo(null);
      setReaction(null);
      setShareMessage("");
    }
  };

  const goHome = (event) => {
    event.preventDefault();
    window.history.pushState({}, "", window.location.pathname);
    setCreatorPageOpen(false);
    setSelectedVideo(null);
    setActiveSection("home");
    setReaction(null);
    setShareMessage("");
  };

  const shareVideo = async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("video", selectedVideo.id);
    const shareData = {
      title: selectedVideo.title,
      text: `Watch ${selectedVideo.title} on Hot Bitch`,
      url: shareUrl.toString(),
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        setShareMessage("Link copied!");
      } else {
        setShareMessage("Sharing is not supported on this device.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Unable to share video.", error);
        setShareMessage("Unable to share this video.");
      }
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={goHome} aria-label="Hot Bitch home">
          <img className="brand-logo-image" src={brandLogo} alt="" />
          <span className="logo"><span className="logo-hot">HOT</span> BITCH</span>
        </a>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {[
            ["home", "Home", homeIcon, homeSelectedIcon],
            ["explore", "Explore", exploreIcon, exploreSelectedIcon],
            ["subscriptions", "Subscriptions", subscriptionIcon, subscriptionSelectedIcon],
            ["library", "Library", libraryIcon, librarySelectedIcon],
            ["history", "History", historyIcon, historySelectedIcon],
          ].map(([id, label, icon, selectedIcon]) => (
            <a
              className={activeSection === id ? "active" : ""}
              href={`#${id}`}
              key={id}
              onClick={id === "home" ? goHome : (event) => {
                event.preventDefault();
                setActiveSection(id);
              }}
            >
              <img src={activeSection === id ? selectedIcon : icon} alt="" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-promo">
          <span className="promo-crown" aria-hidden="true">♛</span>
          <strong>Creator Studio</strong>
          <p>Manage your channel and videos.</p>
          <button onClick={() => setCreatorPageOpen(true)}>Open Studio <span aria-hidden="true">→</span></button>
        </div>
      </aside>

      <div className="app-main">
        <header className="navbar">
          <video
            className="navbar-brand-video"
            src={brandLoopVideo}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
          />
          <form className="search-bar" role="search" onSubmit={(event) => event.preventDefault()}>
            <button type="submit" aria-label="Search">
              <img src={searchIcon} alt="" />
            </button>
            <input
              type="search"
              value={searchQuery}
              onChange={updateSearchQuery}
              placeholder="Search videos..."
              aria-label="Search videos"
            />
            <span className="search-shortcut" aria-hidden="true">Ctrl + K</span>
          </form>
          <nav className="top-nav" aria-label="Featured navigation">
            <a className={activeSection === "home" && !selectedVideo ? "active" : ""} href="#home" onClick={goHome}>Home</a>
            <a className={activeSection === "explore" ? "active" : ""} href="#explore" onClick={() => setActiveSection("explore")}>Explore</a>
            <a className={activeSection === "subscriptions" ? "active" : ""} href="#subscriptions" onClick={() => setActiveSection("subscriptions")}>Subscriptions</a>
          </nav>
          <button className="notification-button" aria-label="Notifications">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </svg>
            <i aria-hidden="true" />
          </button>
          <button
            className="profile-button"
            onClick={() => setCreatorPageOpen((current) => !current)}
            aria-label={creatorPageOpen ? "Close creator studio" : "Open creator studio"}
            title="Creator Studio"
          >
            {channel?.profileImageUrl ? (
              <img src={channel.profileImageUrl} alt="" />
            ) : (
              channel?.name?.slice(0, 1).toUpperCase() ?? "D"
            )}
          </button>
          <span className="profile-chevron" aria-hidden="true">⌄</span>
        </header>

        {creatorPageOpen ? (
          <CreatorPage
            channel={channel}
            uploadedVideos={uploadedVideos}
            onCreateChannel={setChannel}
            onUploadVideo={addUploadedVideo}
            onBack={() => setCreatorPageOpen(false)}
          />
        ) : selectedVideo && !normalizedSearchQuery ? (
          <main className="video-detail">
          <button className="back-home" onClick={goHome}>
            <span aria-hidden="true">←</span> Back to Home
          </button>
          <div className="detail-layout">
            <section className="detail-main">
              <div className="detail-player">
                <video
                  key={selectedVideo.id}
                  src={selectedVideo.src}
                  controls
                  autoPlay
                  playsInline
                />
              </div>

              <h1 className="detail-title">{selectedVideo.title}</h1>

              <div className="video-channel-actions">
                <div className="channel-info">
                  <span className="channel-avatar" aria-hidden="true">HB</span>
                  <div>
                    <h2>Keep It A HotBitch</h2>
                    <p>0 subscribers</p>
                  </div>
                  <button
                    className={`subscribe-button ${subscribed ? "subscribed" : ""}`}
                    onClick={() => setSubscribed((current) => !current)}
                  >
                    {subscribed ? "Subscribed" : "Subscribe"}
                  </button>
                </div>

                <div className="video-actions">
                  <div className="reaction-buttons" aria-label="Video rating">
                    <button
                      className={reaction === "like" ? "selected" : ""}
                      onClick={() => setReaction(reaction === "like" ? null : "like")}
                      aria-label="Like video"
                      aria-pressed={reaction === "like"}
                    >
                      <span aria-hidden="true">♥</span> Like
                    </button>
                    <button
                      className={reaction === "dislike" ? "selected" : ""}
                      onClick={() => setReaction(reaction === "dislike" ? null : "dislike")}
                      aria-label="Dislike video"
                      aria-pressed={reaction === "dislike"}
                    >
                      <span aria-hidden="true">↘</span> Dislike
                    </button>
                  </div>
                  <button className="share-button" onClick={shareVideo}>
                    <span aria-hidden="true">↗</span> Share
                  </button>
                  {shareMessage && (
                    <span className="share-message" role="status">{shareMessage}</span>
                  )}
                </div>
              </div>
            </section>

            <aside className="suggested-videos">
              <h2>Suggested videos</h2>
              <div className="suggestion-list">
                {availableVideos
                  .filter((video) => video.id !== selectedVideo.id)
                  .slice(0, 8)
                  .map((video) => (
                    <article
                      className="suggestion-card"
                      key={video.id}
                      onClick={() => selectVideo(video)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          selectVideo(video);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="suggestion-thumbnail" aria-hidden="true">
                        <span>▶</span>
                      </div>
                      <div className="suggestion-info">
                        <h3>{video.title}</h3>
                        <p>{video.creator}</p>
                        <p>{video.views}</p>
                      </div>
                    </article>
                  ))}
              </div>
            </aside>
          </div>
          </main>
        ) : (
          <main className="feed" id="home">
            {!normalizedSearchQuery && (
              <section className="hero-banner" aria-label="Featured banners">
                {banners[activeBannerIndex] ? (
                  <img
                    className="hero-banner-image"
                    src={banners[activeBannerIndex].src}
                    alt={banners[activeBannerIndex].name}
                  />
                ) : (
                  <div className="hero-banner-placeholder" aria-hidden="true" />
                )}
                <div className="hero-banner-shade" />
                <div className="hero-banner-content">
                  <p className="hero-eyebrow">PREMIUM · EXCLUSIVE</p>
                  <h1><span>HOT</span> BITCH</h1>
                  <p className="hero-tagline">Watch. Enjoy. <em>Repeat.</em></p>
                  <div className="hero-actions">
                    <button
                      className="hero-play-button"
                      onClick={() => {
                        const videoId = banners[activeBannerIndex]?.videoId;
                        const video = availableVideos.find(
                          (availableVideo) => String(availableVideo.id) === String(videoId)
                        ) ?? availableVideos[0];
                        selectVideo(video);
                      }}
                      disabled={!availableVideos.length}
                    >
                      <span aria-hidden="true">▶</span> Play Now
                    </button>
                    <button className="hero-info-button" onClick={() => document.getElementById("trending")?.scrollIntoView({ behavior: "smooth" })}>
                      <span aria-hidden="true">ⓘ</span> More Info
                    </button>
                    <label className="hero-upload-button">
                      <span aria-hidden="true">＋</span> Add banners
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={addBanners}
                        aria-label="Add banner images"
                      />
                    </label>
                  </div>
                  {bannerMessage && <span className="banner-message" role="status">{bannerMessage}</span>}
                </div>
                {banners.length > 1 && (
                  <>
                    <button className="banner-arrow banner-previous" onClick={() => changeBanner(-1)} aria-label="Previous banner">‹</button>
                    <button className="banner-arrow banner-next" onClick={() => changeBanner(1)} aria-label="Next banner">›</button>
                  </>
                )}
                <div className="banner-indicators" aria-label={`${banners.length} banners`}>
                  {banners.length ? banners.map((banner, index) => (
                    <button
                      className={index === activeBannerIndex ? "active" : ""}
                      key={banner.id}
                      onClick={() => setActiveBannerIndex(index)}
                      aria-label={`Show banner ${index + 1}`}
                      aria-current={index === activeBannerIndex ? "true" : undefined}
                    />
                  )) : <span className="active" />}
                </div>
                {banners.length > 0 && (
                  <span className="banner-count">{activeBannerIndex + 1} / {banners.length}</span>
                )}
              </section>
            )}

            {pendingBanners.length > 0 && (
              <div className="banner-video-dialog" role="dialog" aria-modal="true" aria-labelledby="banner-video-title">
                <form className="banner-video-dialog-card" onSubmit={savePendingBanners}>
                  <div className="banner-video-dialog-heading">
                    <div>
                      <h2 id="banner-video-title">Choose a video for each banner</h2>
                      <p>Select the video that should play when each banner is featured.</p>
                    </div>
                    <button type="button" onClick={cancelPendingBanners} aria-label="Cancel banner upload">×</button>
                  </div>
                  <div className="banner-video-choices">
                    {pendingBanners.map((banner, index) => (
                      <div className="banner-video-choice" key={banner.id}>
                        <img src={banner.src} alt="" />
                        <span className="banner-video-choice-name">{banner.name}</span>
                        <label className="creator-field" htmlFor={`banner-video-${banner.id}`}>
                          Video to play
                          <select
                            id={`banner-video-${banner.id}`}
                            value={bannerVideoSelections[banner.id] ?? ""}
                            onChange={(event) => setBannerVideoSelections((current) => ({
                              ...current,
                              [banner.id]: event.target.value,
                            }))}
                            required
                            autoFocus={index === 0}
                          >
                            <option value="" disabled>Select a video</option>
                            {availableVideos.map((video) => (
                              <option key={video.id} value={String(video.id)}>
                                {video.title} — {video.creator}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="banner-video-dialog-actions">
                    <button type="button" className="banner-cancel-button" onClick={cancelPendingBanners}>Cancel</button>
                    <button type="submit" className="creator-primary-button">Add to slideshow</button>
                  </div>
                </form>
              </div>
            )}

            <section className="trending-section" id="trending">
              <div className="section-heading">
                <h2><img src={trendingIcon} alt="" /> Trending Now</h2>
                <button onClick={() => document.querySelector(".video-feed")?.scrollIntoView({ behavior: "smooth" })}>
                  See All <span aria-hidden="true">→</span>
                </button>
              </div>
              <section className="video-feed">
                {filteredVideos.slice(0, 3).map((video, index) => (
                  <VideoCard key={video.id} video={video} onSelect={selectVideo} duration={["18:24", "22:17", "15:32"][index % 3]} />
                ))}
              </section>
              {normalizedSearchQuery && filteredVideos.length === 0 && (
                <p className="no-search-results" role="status">No videos found.</p>
              )}
            </section>
            <section className="recommended-section">
              <div className="section-heading">
                <h2><span className="recommended-icon" aria-hidden="true">▶</span> Recommended for you</h2>
                <button onClick={() => document.querySelector(".recommended-video-feed")?.scrollIntoView({ behavior: "smooth" })}>
                  See All <span aria-hidden="true">→</span>
                </button>
              </div>
              <section className="video-feed recommended-video-feed">
                {filteredVideos.map((video, index) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    onSelect={selectVideo}
                    duration={["18:24", "22:17", "15:32", "20:46", "12:18"][index % 5]}
                  />
                ))}
              </section>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
