import React, { useCallback, useEffect, useRef, useState } from "react";
import KonvaEditor, { TransformRect } from "src/components/KonvaEditor";
import SplitText from "src/components/SplitText";

import { Button } from "@material-tailwind/react";
import Footer from "src/components/Footer";

import holdAndScrollVideo from "src/assets/hold_and_scroll.mp4";

interface VideoPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface VideoData {
  file: File;
  firstFrame: string;
  duration: number;
  fps: number;
}

type ExtractionMode = "even" | "smart";
type FileFormat = "image/png" | "image/jpeg" | "image/webp";

const StaticHeader = React.memo(function StaticHeader() {
  return (
    <header className="mb-6">
      <SplitText
        text="Hold and scroll"
        className="text-2xl font-semibold text-center"
        delay={100}
        duration={0.6}
        ease="power3.out"
        splitType="chars"
        from={{ opacity: 0, y: 40 }}
        to={{ opacity: 1, y: 0 }}
        threshold={0.1}
        rootMargin="-100px"
        textAlign="center"
        onLetterAnimationComplete={() => {}}
      />

      <p className="text-neutral-500 mt-1">
        {`점을 잡고 드래그하면 내 피드가 살아 움직일 거에요. 가지고 있는 짧은 영상을 흥미로운 피드로 전환해보세요.`}
      </p>
      <div className="text-xs text-neutral-500 flex flex-col mt-6">
        <p className="">
          짧은 영상을 4:5 피드 영역에 배치하고 프레임을 추출해 인스타그램 캐러셀로 올릴 이미지를
          만듭니다.
        </p>
        <p className="mt-2">
          팁: 4:5 비율의 피드 이미지로 추출됩니다. 영상을 적절한 위치에 배치하고 프레임을
          추출하세요.
        </p>
        <p>개인정보: 모든 처리는 브라우저 내에서만 수행되며, 서버로 업로드되지 않습니다.</p>
      </div>
    </header>
  );
});

const VideoFeedPlacement: React.FC = () => {
  // 4:5 비율의 피드 크기 (인스타그램 표준 1080x1350)
  const FEED_WIDTH = 1080;
  const FEED_HEIGHT = 1350;

  // 미리보기용 작은 크기 (비율 유지)
  const PREVIEW_WIDTH = 400;
  const PREVIEW_HEIGHT = 500;

  const [videoData, setVideoData] = useState<VideoData | null>(null);
  // 참고용 비율 (현재 편집기는 Konva에서 처리). 사용하지 않으므로 제거
  // const [videoAspectRatio, setVideoAspectRatio] = useState<number | null>(null);
  const [videoPosition, setVideoPosition] = useState<VideoPosition>({
    x: 50,
    y: 50,
    width: 200,
    height: 150,
  });
  // 로우레벨 캔버스 편집 로직은 Konva로 대체되어 불필요
  const [extractedFrames, setExtractedFrames] = useState<string[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [activeLayer, setActiveLayer] = useState<"video" | "background">("video");
  const [backgroundPosition, setBackgroundPosition] = useState<TransformRect>({
    x: 0,
    y: 0,
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
  });

  // 모바일 대응: 미리보기 캔버스의 크기를 컨테이너 폭에 맞춰 동적으로 계산
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const [previewSize, setPreviewSize] = useState<{ width: number; height: number }>({
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
  });

  useEffect(() => {
    const recalc = () => {
      const availableWidth = pageContainerRef.current?.clientWidth ?? window.innerWidth;
      // 4:5 비율 유지, 최소 240px, 최대 400px, 단 컨테이너 폭을 넘지 않도록 제한
      const width = Math.max(240, Math.min(400, availableWidth));
      const height = Math.round((width * 5) / 4);
      setPreviewSize({ width, height });
    };
    recalc();
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, []);

  // 초기 진입/영상 선택 시 배경 사각형을 현재 미리보기 크기로 동기화 (사용자 편집을 덮어쓰지 않도록 기본값일 때만)
  useEffect(() => {
    if (!videoData) return;
    setBackgroundPosition((prev) => {
      const isDefault =
        prev.x === 0 &&
        prev.y === 0 &&
        prev.width === PREVIEW_WIDTH &&
        prev.height === PREVIEW_HEIGHT;
      if (isDefault) {
        return { x: 0, y: 0, width: previewSize.width, height: previewSize.height };
      }
      return prev;
    });
  }, [videoData, previewSize.width, previewSize.height]);
  const [frameCount, setFrameCount] = useState(8);
  const [extractionMode, setExtractionMode] = useState<ExtractionMode>("even");
  const [fileFormat, setFileFormat] = useState<FileFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.92);
  const [error, setError] = useState<string | null>(null);

  // 메인 화면 미리보기 관련 상태
  const [currentPreviewFrame, setCurrentPreviewFrame] = useState(0);
  const [isPreviewDragging, setIsPreviewDragging] = useState(false);
  const [previewStartX, setPreviewStartX] = useState(0);
  const [previewStartFrame, setPreviewStartFrame] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 비디오 파일 업로드 처리
  const handleVideoUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !file.type.startsWith("video/")) {
        setError("비디오 파일을 선택해주세요.");
        return;
      }

      // 새 비디오 선택 시 상태 초기화
      setError(null);
      setExtractedFrames([]);
      setCurrentPreviewFrame(0);
      setProgress(0);
      setIsExtracting(false);

      // 상태 초기화 외 참조 정리 없음

      const videoElement = document.createElement("video");
      videoElement.src = URL.createObjectURL(file);

      videoElement.onloadedmetadata = () => {
        // 첫 프레임 추출
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;

        videoElement.currentTime = 0;
        videoElement.onseeked = () => {
          ctx?.drawImage(videoElement, 0, 0);
          const firstFrame = canvas.toDataURL("image/jpeg", 0.8);

          setVideoData({
            file,
            firstFrame,
            duration: videoElement.duration,
            fps: 30, // 기본값, 실제로는 영상에서 추출해야 함
          });

          // 초기 위치를 영상 비율에 맞게 조정
          const ar = videoElement.videoWidth / videoElement.videoHeight;
          const initialWidth = 200;
          const initialHeight = initialWidth / ar;

          // 미리보기에서는 작은 크기로, 실제 추출에서는 큰 크기로 비율 계산
          setVideoPosition({
            x: (previewSize.width - initialWidth) / 2,
            y: (previewSize.height - initialHeight) / 2,
            width: initialWidth,
            height: initialHeight,
          });

          URL.revokeObjectURL(videoElement.src);
        };
      };

      videoElement.onerror = () => {
        setError("비디오 파일을 로드할 수 없습니다.");
        URL.revokeObjectURL(videoElement.src);
      };
    },
    [previewSize.width, previewSize.height]
  );

  // Konva 사용으로 기존 로우 레벨 편집 이벤트는 제거됨

  // 유틸리티 함수들 (HoldAndScroll에서 가져온 로직)
  const dedupeCloseTimes = useCallback((times: number[]): number[] => {
    const minGap = 0.05; // 50ms minimum gap
    const result: number[] = [];
    for (const t of times.sort((a, b) => a - b)) {
      if (!result.length || t - result[result.length - 1] >= minGap) {
        result.push(t);
      }
    }
    return result;
  }, []);

  const evenTimestamps = useCallback(
    (duration: number, count: number): number[] => {
      if (count <= 1) return [0];
      const arr: number[] = [];
      for (let i = 0; i < count; i++) arr.push((duration * i) / (count - 1));
      return dedupeCloseTimes(arr);
    },
    [dedupeCloseTimes]
  );

  // 프레임 유사도 계산을 위한 간단한 차이 점수 함수
  const frameDiff = useCallback((a: Uint8ClampedArray, b: Uint8ClampedArray): number => {
    const n = Math.min(a.length, b.length);
    let sum = 0;
    for (let i = 0; i < n; i += 4) {
      const ag = (a[i] + a[i + 1] + a[i + 2]) / 3;
      const bg = (b[i] + b[i + 1] + b[i + 2]) / 3;
      sum += Math.abs(ag - bg);
    }
    return sum / (n / 4);
  }, []);

  // 비디오의 특정 시점 프레임을 캔버스에 그리기 (배경 반영)
  const drawVideoFrame = useCallback(
    async (video: HTMLVideoElement, ctx: CanvasRenderingContext2D, W: number, H: number) => {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      ctx.clearRect(0, 0, W, H);

      if (backgroundImage) {
        const bgImg = new Image();
        await new Promise<void>((resolve) => {
          bgImg.onload = () => {
            ctx.drawImage(bgImg, 0, 0, W, H);
            resolve();
          };
          bgImg.src = backgroundImage;
        });
      } else {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, W, H);
      }

      const vw = video.videoWidth,
        vh = video.videoHeight;
      const scale = Math.max(W / vw, H / vh);
      const dw = Math.round(vw * scale),
        dh = Math.round(vh * scale);
      const dx = Math.floor((W - dw) / 2),
        dy = Math.floor((H - dh) / 2);
      ctx.drawImage(video, dx, dy, dw, dh);
    },
    [backgroundImage]
  );

  // 비디오 탐색 Promise 래퍼
  const seekVideo = useCallback((video: HTMLVideoElement, t: number): Promise<void> => {
    return new Promise<void>((res, rej) => {
      const timeout = setTimeout(() => {
        cleanup();
        rej(new Error("동영상 탐색 시간초과"));
      }, 5000);

      const onSeeked = () => {
        cleanup();
        res();
      };

      const onError = () => {
        cleanup();
        rej(new Error("동영상 탐색 오류"));
      };

      const cleanup = () => {
        clearTimeout(timeout);
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("error", onError);
      };

      if (Math.abs(video.currentTime - t) < 0.01) {
        res();
        return;
      }

      video.addEventListener("seeked", onSeeked, { once: true });
      video.addEventListener("error", onError, { once: true });
      video.currentTime = t;
    });
  }, []);

  // 스마트 샘플링용 프레임 스코어링 & 타임스탬프 선택
  const scoreFrames = useCallback(
    async (video: HTMLVideoElement, times: number[]): Promise<{ scores: number[] }> => {
      const W = 160,
        H = 200; // Smaller for scoring
      const cvs = document.createElement("canvas");
      cvs.width = W;
      cvs.height = H;
      const ctx = cvs.getContext("2d", { willReadFrequently: true })!;

      const frames: ImageData[] = [];
      for (const t of times) {
        await seekVideo(video, t);
        await drawVideoFrame(video, ctx, W, H);
        frames.push(ctx.getImageData(0, 0, W, H));
      }

      const scores = frames.map((img, i) => {
        if (i === 0) return 0;
        return frameDiff(frames[i - 1].data, img.data);
      });

      return { scores };
    },
    [seekVideo, drawVideoFrame, frameDiff]
  );

  const smartSampleTimestamps = useCallback(
    async (video: HTMLVideoElement, count: number): Promise<number[]> => {
      const duration = video.duration;
      const candidates = 40;
      const times = evenTimestamps(duration, candidates);
      const { scores } = await scoreFrames(video, times);

      const picks: number[] = [];
      const minGap = (duration / count) * 0.4;

      const sorted = times.map((t, i) => ({ t, s: scores[i] })).sort((a, b) => b.s - a.s);

      for (const item of sorted) {
        if (picks.length >= count) break;
        if (picks.every((pt) => Math.abs(pt - item.t) >= minGap)) picks.push(item.t);
      }

      while (picks.length < count) {
        const t = (duration * (picks.length + 0.5)) / count;
        if (picks.every((pt) => Math.abs(pt - t) >= minGap)) picks.push(t);
        else break;
      }

      return picks.sort((a, b) => a - b);
    },
    [evenTimestamps, scoreFrames]
  );

  const delay = useCallback((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)), []);

  // 메인 화면 미리보기 이벤트 핸들러들
  const handlePreviewMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (extractedFrames.length === 0) return;
      setIsPreviewDragging(true);
      setPreviewStartX(e.clientX);
      setPreviewStartFrame(currentPreviewFrame);
    },
    [currentPreviewFrame, extractedFrames.length]
  );

  const handlePreviewMouseMove = useCallback((e: React.MouseEvent) => {
    // 글로벌 이벤트에서 처리됨
    console.log("handlePreviewMouseMove", e);
  }, []);

  const handlePreviewMouseUp = useCallback(() => {
    // 글로벌 이벤트에서 처리됨
  }, []);

  const handlePreviewTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (extractedFrames.length === 0 || e.touches.length === 0) return;
      setIsPreviewDragging(true);
      setPreviewStartX(e.touches[0].clientX);
      setPreviewStartFrame(currentPreviewFrame);
    },
    [currentPreviewFrame, extractedFrames.length]
  );

  const handlePreviewTouchMove = useCallback((e: React.TouchEvent) => {
    // 글로벌 이벤트에서 처리되므로 로컬에서는 아무것도 하지 않음
    // 기본 터치 동작은 CSS touch-action: none으로 방지됨
    console.log("handlePreviewTouchMove", e);
  }, []);

  const handlePreviewTouchEnd = useCallback(() => {
    // 글로벌 이벤트에서 처리됨
  }, []);

  // 글로벌 이벤트로 드래그 끊김 방지
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isPreviewDragging || extractedFrames.length === 0) return;

      const deltaX = e.clientX - previewStartX;
      const sensitivity = 20;
      const frameChange = Math.floor(deltaX / sensitivity);
      const newFrame = Math.max(
        0,
        Math.min(extractedFrames.length - 1, previewStartFrame + frameChange)
      );
      setCurrentPreviewFrame(newFrame);
    };

    const handleGlobalMouseUp = () => {
      setIsPreviewDragging(false);
    };

    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (!isPreviewDragging || extractedFrames.length === 0 || e.touches.length === 0) return;

      // preventDefault는 호출하지 않고 프레임 변경만 처리
      const deltaX = e.touches[0].clientX - previewStartX;
      const sensitivity = 20;
      const frameChange = Math.floor(deltaX / sensitivity);
      const newFrame = Math.max(
        0,
        Math.min(extractedFrames.length - 1, previewStartFrame + frameChange)
      );
      setCurrentPreviewFrame(newFrame);
    };

    const handleGlobalTouchEnd = () => {
      setIsPreviewDragging(false);
    };

    if (isPreviewDragging) {
      document.addEventListener("mousemove", handleGlobalMouseMove);
      document.addEventListener("mouseup", handleGlobalMouseUp);
      document.addEventListener("touchmove", handleGlobalTouchMove);
      document.addEventListener("touchend", handleGlobalTouchEnd);
    }

    return () => {
      document.removeEventListener("mousemove", handleGlobalMouseMove);
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      document.removeEventListener("touchmove", handleGlobalTouchMove);
      document.removeEventListener("touchend", handleGlobalTouchEnd);
    };
  }, [
    isPreviewDragging,
    previewStartX,
    previewStartFrame,
    extractedFrames.length,
    currentPreviewFrame,
  ]);

  // 프레임 추출 함수 (개선된 버전)
  const extractFrames = useCallback(async () => {
    if (!videoData) {
      setError("먼저 비디오를 업로드해주세요.");
      return;
    }

    setIsExtracting(true);
    setExtractedFrames([]);
    setProgress(0);
    setError(null);

    let video: HTMLVideoElement | null = null;
    let videoUrl: string | null = null;

    try {
      videoUrl = URL.createObjectURL(videoData.file);
      video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.style.position = "absolute";
      video.style.top = "-9999px";
      video.style.left = "-9999px";
      video.style.width = "1px";
      video.style.height = "1px";

      document.body.appendChild(video);
      video.src = videoUrl;
      video.load();

      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error("비디오 로딩 시간초과")), 10000);
        const onLoadedMetadata = () => {
          clearTimeout(timeout);
          resolve();
        };
        const onError = () => {
          clearTimeout(timeout);
          reject(new Error("비디오 로딩 실패"));
        };

        if (video!.readyState >= 1) {
          clearTimeout(timeout);
          resolve();
        } else {
          video!.addEventListener("loadedmetadata", onLoadedMetadata, { once: true });
          video!.addEventListener("error", onError, { once: true });
        }
      });

      await new Promise<void>((resolve) => {
        if (video!.readyState >= 3) {
          resolve();
        } else {
          video!.addEventListener("canplay", () => resolve(), { once: true });
          setTimeout(resolve, 2000);
        }
      });

      const canvas = document.createElement("canvas");
      canvas.width = FEED_WIDTH;
      canvas.height = FEED_HEIGHT;
      const ctx = canvas.getContext("2d", { alpha: false })!;

      if (!ctx) {
        throw new Error("Canvas 컨텍스트를 생성할 수 없습니다.");
      }

      // 고품질 이미지를 위한 설정
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // 미리보기(사용자 편집) 크기를 실제 인스타그램 크기로 스케일 계산
      const scaleX = FEED_WIDTH / previewSize.width;
      const scaleY = FEED_HEIGHT / previewSize.height;

      // 타임스탬프 생성
      const timestamps =
        extractionMode === "smart"
          ? await smartSampleTimestamps(video, frameCount)
          : evenTimestamps(video.duration, frameCount);

      const frames: string[] = [];
      for (let i = 0; i < timestamps.length; i++) {
        const t = timestamps[i];
        await seekVideo(video, t);

        // 피드 배경 그리기 (에디터에서 조정한 배경 위치/크기 반영)
        ctx.save();
        // 아트보드 클리핑 (안전)
        ctx.beginPath();
        ctx.rect(0, 0, FEED_WIDTH, FEED_HEIGHT);
        ctx.clip();
        if (backgroundImage) {
          const bgImg = new Image();
          await new Promise<void>((resolve) => {
            bgImg.onload = () => {
              ctx.drawImage(
                bgImg,
                Math.round(backgroundPosition.x * scaleX),
                Math.round(backgroundPosition.y * scaleY),
                Math.round(backgroundPosition.width * scaleX),
                Math.round(backgroundPosition.height * scaleY)
              );
              resolve();
            };
            bgImg.src = backgroundImage;
          });
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, FEED_WIDTH, FEED_HEIGHT);
        }
        ctx.restore();

        // 비디오 프레임을 지정된 위치에 그리기 (에디터 위치/크기 스케일 반영)
        ctx.drawImage(
          video,
          videoPosition.x * scaleX,
          videoPosition.y * scaleY,
          videoPosition.width * scaleX,
          videoPosition.height * scaleY
        );

        const blob: Blob = await new Promise((res, rej) =>
          canvas.toBlob(
            (b) => {
              if (b) {
                res(b);
              } else {
                rej(new Error("이미지 blob 생성에 실패했습니다."));
              }
            },
            fileFormat,
            fileFormat !== "image/png" ? quality : undefined
          )
        );

        const url = URL.createObjectURL(blob);
        frames.push(url);
        setProgress(Math.round(((i + 1) / timestamps.length) * 100));
        await delay(0);
      }

      setExtractedFrames(frames);
      setCurrentPreviewFrame(0); // 첫 번째 프레임으로 초기화
    } catch (error) {
      console.error("프레임 추출 중 오류:", error);
      setError(error instanceof Error ? error.message : "프레임 추출 중 오류가 발생했습니다.");
    } finally {
      if (video && video.parentNode) {
        video.parentNode.removeChild(video);
      }
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
      setIsExtracting(false);
    }
  }, [
    videoData,
    videoPosition,
    frameCount,
    extractionMode,
    fileFormat,
    quality,
    smartSampleTimestamps,
    evenTimestamps,
    seekVideo,
    delay,
    previewSize.width,
    previewSize.height,
    backgroundImage,
    backgroundPosition.x,
    backgroundPosition.y,
    backgroundPosition.width,
    backgroundPosition.height,
  ]);

  // 배경 이미지 업로드 처리
  const handleBackgroundImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      setError("이미지 파일을 선택해주세요.");
      return;
    }

    const url = URL.createObjectURL(file);
    setBackgroundImage(url);
    setError(null);
  }, []);

  // ZIP 다운로드
  const downloadZip = useCallback(async () => {
    if (!extractedFrames.length) return;

    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      for (let i = 0; i < extractedFrames.length; i++) {
        const resp = await fetch(extractedFrames[i]);
        const blob = await resp.blob();
        const idx = String(i + 1).padStart(2, "0");
        const ext =
          fileFormat === "image/png" ? "png" : fileFormat === "image/jpeg" ? "jpg" : "webp";
        zip.file(`frame_${idx}.${ext}`, blob);
      }

      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `frames_${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("ZIP 다운로드 오류:", error);
      setError("ZIP 다운로드 중 오류가 발생했습니다.");
    }
  }, [extractedFrames, fileFormat]);

  return (
    <div
      className="w-full h-full overflow-y-auto text-neutral-900 flex flex-col"
      style={{
        touchAction: "manipulation",
        WebkitUserSelect: "none",
        userSelect: "none",
      }}
    >
      <div ref={pageContainerRef} className="w-full max-w-4xl px-4 md:px-9 py-6 mx-auto">
        <div className="relative w-full overflow-hidden bg-[#000000] mb-10 rounded-xl">
          <div className="pt-[56.25%]" />
          {
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src={holdAndScrollVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          }
        </div>
        <StaticHeader />

        {/* Upload */}
        <section className="mb-6 p-4 bg-white border border-black-500 shadow-sm">
          <label className="block text-sm mb-2 text-neutral-700">영상 업로드 (mp4/webm/mov)</label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className="w-full sm:w-auto file:mr-4 file:px-4 file:py-2 file:border file:border-neutral-300 file:bg-white file:text-neutral-700 file:cursor-pointer hover:file:bg-neutral-50 text-sm"
            />
            {videoData && (
              <>
                <span className="text-xs text-neutral-500">
                  {videoData.duration.toFixed(2)}s 영상
                </span>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                      fileInputRef.current.click();
                    }
                  }}
                  className="text-xs text-neutral-900 hover:text-neutral-700 underline"
                >
                  다른 영상 선택
                </button>
              </>
            )}
          </div>
        </section>

        {/* Background Image Upload */}
        <section className="mb-6 p-4 bg-white border border-black-500 shadow-sm">
          <label className="block text-sm mb-2 text-neutral-700">배경 이미지 (선택사항)</label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              type="file"
              accept="image/*"
              onChange={handleBackgroundImageUpload}
              className="w-full sm:w-auto file:mr-4 file:px-4 file:py-2 file:border file:border-neutral-300 file:bg-white file:text-neutral-700 file:cursor-pointer hover:file:bg-neutral-50 text-sm"
            />
            {backgroundImage && (
              <span className="text-xs text-neutral-500">배경 이미지 설정됨</span>
            )}
            {backgroundImage && (
              <button
                onClick={() => setBackgroundImage(null)}
                className="text-xs text-red-600 hover:text-red-700 underline"
              >
                제거
              </button>
            )}
          </div>
          <p className="text-xs text-neutral-500 mt-2">업로드하지 않으면 흰색 배경이 사용됩니다.</p>
        </section>

        {/* Video Positioning Canvas (Konva Editor) */}
        {videoData && (
          <section className="mb-6">
            <label className="block text-sm mb-2 text-neutral-700">
              4:5 피드 미리보기 (배경/영상 선택 후 드래그/핸들로 편집)
            </label>
            <div className="w-full relative bg-white flex flex-col items-center">
              <div className="relative bg-white border border-black-500">
                <KonvaEditor
                  width={previewSize.width}
                  height={previewSize.height}
                  backgroundSrc={backgroundImage}
                  videoPreviewSrc={videoData.firstFrame}
                  activeLayer={activeLayer}
                  setActiveLayer={setActiveLayer}
                  backgroundRect={backgroundPosition}
                  setBackgroundRect={setBackgroundPosition}
                  videoRect={{
                    x: videoPosition.x,
                    y: videoPosition.y,
                    width: videoPosition.width,
                    height: videoPosition.height,
                  }}
                  setVideoRect={(next) =>
                    setVideoPosition({
                      x: next.x,
                      y: next.y,
                      width: next.width,
                      height: next.height,
                    })
                  }
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 mt-3">
              <Button
                variant={activeLayer === "background" ? "filled" : "outlined"}
                onClick={() => setActiveLayer("background")}
              >
                배경 편집
              </Button>
              <Button
                variant={activeLayer === "video" ? "filled" : "outlined"}
                onClick={() => setActiveLayer("video")}
              >
                영상 편집
              </Button>
            </div>

            {/* 뷰포트 정보 */}
            <div className="grid grid-cols-2 gap-4 mt-3 text-xs text-neutral-500">
              <div>
                영상 위치: ({videoPosition.x.toFixed(0)}, {videoPosition.y.toFixed(0)})
              </div>
              <div>
                영상 크기: {videoPosition.width.toFixed(0)} × {videoPosition.height.toFixed(0)}
              </div>
              {backgroundImage && (
                <>
                  <div>
                    배경 위치: ({backgroundPosition.x.toFixed(0)}, {backgroundPosition.y.toFixed(0)}
                    )
                  </div>
                  <div>
                    배경 크기: {backgroundPosition.width.toFixed(0)} ×{" "}
                    {backgroundPosition.height.toFixed(0)}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Controls */}
        <section className="mb-6 grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-white border border-black-500">
            <label className="block text-sm mb-2 text-neutral-700">프레임 개수</label>
            <input
              type="range"
              min={1}
              max={20}
              value={frameCount}
              onChange={(e) => setFrameCount(parseInt(e.target.value))}
              className="w-full appearance-none h-2 bg-neutral-200 rounded-full outline-none"
              style={{
                WebkitAppearance: "none",
                touchAction: "manipulation",
              }}
            />
            <div className="text-sm mt-1">{frameCount} 장</div>
            <label className="block text-sm mt-4 mb-2 text-neutral-700">샘플링 방식</label>
            <div
              role="radiogroup"
              aria-label="샘플링 방식"
              className="flex items-center gap-3 text-sm"
            >
              <button
                type="button"
                role="radio"
                aria-checked={extractionMode === "even"}
                onClick={() => setExtractionMode("even")}
                className="px-3 py-1 bg-transparent text-neutral-900 inline-flex items-center focus:outline-none"
              >
                <span
                  className="mr-2 inline-flex items-center justify-center w-5 h-5 rounded-full border"
                  style={{
                    borderColor: extractionMode === "even" ? "#0a0a0a" : "#e5e7eb",
                    backgroundColor: extractionMode === "even" ? "#0a0a0a" : "#ffffff",
                  }}
                >
                  <span
                    className="rounded-full bg-white"
                    style={{ width: 10, height: 10, opacity: extractionMode === "even" ? 1 : 0 }}
                  />
                </span>
                <span>균등 간격</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={extractionMode === "smart"}
                onClick={() => setExtractionMode("smart")}
                className="px-3 py-1 bg-transparent text-neutral-900 inline-flex items-center focus:outline-none"
              >
                <span
                  className="mr-2 inline-flex items-center justify-center w-5 h-5 rounded-full border"
                  style={{
                    borderColor: extractionMode === "smart" ? "#0a0a0a" : "#e5e7eb",
                    backgroundColor: extractionMode === "smart" ? "#0a0a0a" : "#ffffff",
                  }}
                >
                  <span
                    className="rounded-full bg-white"
                    style={{ width: 10, height: 10, opacity: extractionMode === "smart" ? 1 : 0 }}
                  />
                </span>
                <span>스마트(변화 많은 구간 우선)</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-white border border-black-500">
            <label className="block text-sm mb-2 text-neutral-700">파일 포맷 및 품질</label>
            <select
              className="w-full bg-white border border-neutral-300 px-3 py-2 text-sm mb-3 text-neutral-800 focus:ring-0 focus:outline-none"
              value={fileFormat}
              onChange={(e) => setFileFormat(e.target.value as FileFormat)}
            >
              <option value="image/jpeg">JPG (권장, 고품질)</option>
              <option value="image/png">PNG (무손실, 큰 용량)</option>
              <option value="image/webp">WEBP (최고 압축)</option>
            </select>

            {fileFormat !== "image/png" && (
              <div>
                <label className="block text-sm mb-1 text-neutral-700">
                  품질 ({Math.round(quality * 100)}%)
                </label>
                <input
                  type="number"
                  step={0.05}
                  min={0.1}
                  max={1}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  inputMode="decimal"
                  className="w-full bg-white border border-neutral-300 px-3 py-2 text-sm text-neutral-800 focus:ring-0 focus:outline-none"
                  style={{ touchAction: "manipulation" }}
                />
              </div>
            )}
          </div>
        </section>

        {/* Actions */}
        <section className="mb-6 flex flex-wrap items-center gap-3">
          <Button color="black" disabled={!videoData || isExtracting} onClick={extractFrames}>
            {isExtracting ? "추출 중…" : "프레임 추출"}
          </Button>
          <Button
            variant="outlined"
            color="black"
            disabled={!extractedFrames.length || isExtracting}
            onClick={downloadZip}
          >
            ZIP 다운로드
          </Button>

          {isExtracting && (
            <div className="flex items-center gap-2 text-sm text-neutral-700">
              <div className="w-40 h-2 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-neutral-900" style={{ width: `${progress}%` }} />
              </div>
              <span>{progress}%</span>
            </div>
          )}

          {error && <div className="text-red-400 text-sm">{error}</div>}
        </section>

        {/* Preview Section */}
        <section className="mb-10">
          {extractedFrames.length > 0 ? (
            <div>
              {/* 큰 미리보기 영역 */}
              <div className="mb-8 max-w-xl mx-auto">
                <div className="text-sm text-neutral-500 mb-4">
                  인스타그램 미리보기 ({extractedFrames.length} 장)
                </div>
                <div className="flex flex-col items-center w-full">
                  <div
                    className="relative bg-black overflow-hidden select-none cursor-grab active:cursor-grabbing w-full border-2 border-neutral-300"
                    style={{ aspectRatio: "4/5", maxWidth: "1080px", touchAction: "none" }}
                    onMouseDown={handlePreviewMouseDown}
                    onMouseMove={handlePreviewMouseMove}
                    onMouseUp={handlePreviewMouseUp}
                    onMouseLeave={handlePreviewMouseUp}
                    onTouchStart={handlePreviewTouchStart}
                    onTouchMove={handlePreviewTouchMove}
                    onTouchEnd={handlePreviewTouchEnd}
                  >
                    <img
                      src={extractedFrames[currentPreviewFrame]}
                      alt={`Frame ${currentPreviewFrame + 1}`}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />

                    {/* Frame indicator */}
                    <div className="absolute top-4 left-4 bg-black/80 text-white text-sm px-3 py-2 rounded-lg">
                      {currentPreviewFrame + 1}/{extractedFrames.length}
                    </div>

                    {/* Progress bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-2 bg-white/30">
                      <div
                        className="h-full bg-neutral-900 transition-all duration-100"
                        style={{
                          width: `${((currentPreviewFrame + 1) / extractedFrames.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="mt-4 text-center">
                    <div className="text-neutral-500 text-sm">드래그하여 프레임 이동</div>
                  </div>
                </div>
              </div>

              {/* 작은 썸네일 그리드 */}
              <div>
                <div className="text-sm text-neutral-500 mb-2">
                  모든 프레임 ({extractedFrames.length} 장)
                </div>
                <div
                  className="grid"
                  style={{
                    gridTemplateColumns: `repeat(auto-fill, minmax(120px, 1fr))`,
                    gap: "8px",
                  }}
                >
                  {extractedFrames.map((src, i) => (
                    <button
                      key={src}
                      onClick={() => setCurrentPreviewFrame(i)}
                      className={`relative overflow-hidden border-2 transition-all ${
                        i === currentPreviewFrame
                          ? "border-neutral-900 ring-2 ring-neutral-900/30"
                          : "border-neutral-300 hover:border-neutral-400"
                      }`}
                    >
                      <img
                        src={src}
                        alt={`frame_${i + 1}`}
                        className="w-full h-full object-cover aspect-[4/5]"
                      />
                      <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      {i === currentPreviewFrame && (
                        <div className="absolute inset-0 bg-neutral-900/10 flex items-center justify-center">
                          <div className="w-6 h-6 bg-neutral-900 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">▶</span>
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-neutral-500">
              프레임을 추출하면 여기 미리보기가 표시됩니다.
            </div>
          )}
        </section>
      </div>
      <Footer />

      {/* 숨겨진 비디오 엘리먼트 (프레임 추출용) */}
      <video ref={videoRef} style={{ display: "none" }} muted playsInline />
    </div>
  );
};

export default VideoFeedPlacement;
