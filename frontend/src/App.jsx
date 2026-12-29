
import { useEffect, useRef, useState } from "react";
import brandLogo from "./assets/HotBitch L2.png";
import "./App.css";

const videoFiles = [
  "/videos/video1.mov",
  "/videos/video2.mov",
  "/videos/video3.mp4",
];

const videos = videoFiles.map((src, index) => ({
  id: index + 1,
  title: `Sample Video ${index + 1}`,
  creator: "Keep It A HotBitch",
  views: `${Number(((index + 1) * 1.2).toFixed(1))}K views`,
  src,
}));

const getVideoFromUrl = () => {
  const videoId = Number(new URLSearchParams(window.location.search).get("video"));
  return videos.find((video) => video.id === videoId) ?? null;
};

function VideoCard({ video, onSelect }) {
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
        <span className="preview-play" aria-hidden="true">▶</span>
      </div>

      <div className="video-info">
        <h3>{video.title}</h3>
        <p>{video.creator} · {video.views}</p>
      </div>
    </article>
  );
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState(getVideoFromUrl);
  const [subscribed, setSubscribed] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    const syncVideoFromUrl = () => {
      setSelectedVideo(getVideoFromUrl());
      setReaction(null);
      setShareMessage("");
    };

    window.addEventListener("popstate", syncVideoFromUrl);
    return () => window.removeEventListener("popstate", syncVideoFromUrl);
  }, []);

  const selectVideo = (video) => {
    window.history.pushState({ videoId: video.id }, "", `?video=${video.id}`);
    setSelectedVideo(video);
    setReaction(null);
    setShareMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = (event) => {
    event.preventDefault();
    window.history.pushState({}, "", window.location.pathname);
    setSelectedVideo(null);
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
      <header className="navbar">
        <div className="brand">
          <img
            src={brandLogo}
            alt="Hot Bitch Logo"
            className="brand-logo"
          />

          <h2 className="logo">
            <span className="logo-hot">HOT</span> BITCH
          </h2>
        </div>
        <nav>
          <a className={!selectedVideo ? "active" : ""} href="#home" onClick={goHome}>Home</a>
          <a href="#explore">Explore</a>
          <a href="#subscriptions">Subscriptions</a>
        </nav>
        <button className="profile-button">U</button>
      </header>

      {selectedVideo ? (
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
                  <img src={brandLogo} alt="" className="channel-avatar" />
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
                {videos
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
          <div className="feed-heading">
            <h1>Home Feed</h1>
            <p>Discover something interesting today.</p>
          </div>

          <section className="video-feed">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} onSelect={selectVideo} />
            ))}
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
