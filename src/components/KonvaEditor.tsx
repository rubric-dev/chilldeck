import React, { useEffect, useRef, useState } from "react";
import { Group, Image as KonvaImage, Layer, Stage, Transformer } from "react-konva";

export type TransformRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type ActiveLayer = "video" | "background";

interface KonvaEditorProps {
  width: number;
  height: number;
  backgroundSrc: string | null;
  videoPreviewSrc: string | null;
  activeLayer: ActiveLayer;
  setActiveLayer: (layer: ActiveLayer) => void;
  backgroundRect: TransformRect;
  setBackgroundRect: (next: TransformRect) => void;
  videoRect: TransformRect;
  setVideoRect: (next: TransformRect) => void;
  keepRatio?: boolean;
}

function useHTMLImage(src: string | null): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) {
      setImg(null);
      return;
    }
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => setImg(image);
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);
  return img;
}

const KonvaEditor: React.FC<KonvaEditorProps> = ({
  width,
  height,
  backgroundSrc,
  videoPreviewSrc,
  activeLayer,
  setActiveLayer,
  backgroundRect,
  setBackgroundRect,
  videoRect,
  setVideoRect,
  keepRatio = true,
}) => {
  const bgImage = useHTMLImage(backgroundSrc);
  const videoImage = useHTMLImage(videoPreviewSrc);

  const bgRef = useRef<any>(null);
  const videoRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);

  // 선택 레이어가 바뀌거나 이미지가 로드/변환되면 Transformer를 다시 연결
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const node = activeLayer === "video" ? videoRef.current : bgRef.current;
    if (node) {
      // 다음 프레임에 연결하여 노드가 레이어에 추가된 후 동작하도록 함
      requestAnimationFrame(() => {
        tr.nodes([node]);
        tr.getLayer()?.batchDraw();
      });
    } else {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
    }
  }, [activeLayer, bgImage, videoImage, backgroundRect, videoRect]);

  const handleTransformEnd = (layer: ActiveLayer) => {
    const node = layer === "video" ? videoRef.current : bgRef.current;
    if (!node) return;

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    const next: TransformRect = {
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
    };

    if (layer === "video") setVideoRect(next);
    else setBackgroundRect(next);
  };

  const handleDragEnd = (layer: ActiveLayer, e: any) => {
    const node = e.target;
    const next: TransformRect = {
      x: node.x(),
      y: node.y(),
      width: layer === "video" ? videoRect.width : backgroundRect.width,
      height: layer === "video" ? videoRect.height : backgroundRect.height,
    };
    if (layer === "video") setVideoRect(next);
    else setBackgroundRect(next);
  };

  return (
    <Stage width={width} height={height} className="bg-white select-none">
      <Layer>
        {/* 아트보드 클리핑 그룹 */}
        <Group clip={{ x: 0, y: 0, width, height }}>
          {bgImage && (
            <KonvaImage
              ref={bgRef}
              image={bgImage}
              x={backgroundRect.x}
              y={backgroundRect.y}
              width={backgroundRect.width}
              height={backgroundRect.height}
              listening={true}
              draggable
              onClick={() => setActiveLayer("background")}
              onTap={() => setActiveLayer("background")}
              onDragEnd={(e) => handleDragEnd("background", e)}
              onTransformEnd={() => handleTransformEnd("background")}
            />
          )}

          {videoImage && (
            <KonvaImage
              ref={videoRef}
              image={videoImage}
              x={videoRect.x}
              y={videoRect.y}
              width={videoRect.width}
              height={videoRect.height}
              draggable
              listening={true}
              onClick={() => setActiveLayer("video")}
              onTap={() => setActiveLayer("video")}
              onDragEnd={(e) => handleDragEnd("video", e)}
              onTransformEnd={() => handleTransformEnd("video")}
            />
          )}
        </Group>

        {/* 선택 오버레이: 대지 밖에서도 보여야 하므로 클립 밖에서 렌더 */}
        <Transformer
          ref={transformerRef}
          rotateEnabled={false}
          keepRatio={keepRatio}
          enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
          boundBoxFunc={(oldBox, newBox) => newBox}
        />
      </Layer>
    </Stage>
  );
};

export default KonvaEditor;
