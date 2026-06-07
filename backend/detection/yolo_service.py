import numpy as np
from pathlib import Path
from django.conf import settings


def _cv2():
    import cv2
    return cv2

_model = None


def get_model():
    global _model
    if _model is None:
        from ultralytics import YOLO
        model_path = str(settings.YOLO_MODEL_PATH)
        if not Path(model_path).exists():
            raise FileNotFoundError(f'Modèle introuvable : {model_path}')
        _model = YOLO(model_path)
    return _model


def preprocess_for_inference(image_path: str, lateralite: str = 'G') -> np.ndarray:
    cv2 = _cv2()
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError(f'Image illisible : {image_path}')

    if len(img.shape) == 3:
        img = img[:, :, 0]

    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    img = clahe.apply(img)

    target = 640
    h, w = img.shape
    scale = target / max(h, w)
    new_h, new_w = int(h * scale), int(w * scale)
    img_r = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
    canvas = np.zeros((target, target), dtype=np.uint8)
    pad_top = (target - new_h) // 2
    pad_left = (target - new_w) // 2
    canvas[pad_top : pad_top + new_h, pad_left : pad_left + new_w] = img_r

    return cv2.cvtColor(canvas, cv2.COLOR_GRAY2RGB)


def run_detection(image_path: str, lateralite: str = 'G') -> dict:
    cv2 = _cv2()
    conf = settings.YOLO_CONF_THRESHOLD
    iou = settings.YOLO_IOU_THRESHOLD
    model = get_model()

    img_orig = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img_orig is None:
        raise ValueError(f'Image illisible : {image_path}')
    H_orig, W_orig = img_orig.shape[:2]

    img_preprocessed = preprocess_for_inference(image_path, lateralite)

    results = model.predict(
        source=img_preprocessed,
        conf=conf,
        iou=iou,
        augment=True,
        verbose=False,
    )

    r = results[0]
    H_pre, W_pre = img_preprocessed.shape[:2]

    scale = min(W_pre / W_orig, H_pre / H_orig)
    new_w = int(W_orig * scale)
    new_h = int(H_orig * scale)
    pad_left = (W_pre - new_w) // 2
    pad_top = (H_pre - new_h) // 2

    detections = []
    for box in r.boxes:
        x1_pre = float(box.xyxy[0][0])
        y1_pre = float(box.xyxy[0][1])
        x2_pre = float(box.xyxy[0][2])
        y2_pre = float(box.xyxy[0][3])

        x1_pad = x1_pre - pad_left
        y1_pad = y1_pre - pad_top
        x2_pad = x2_pre - pad_left
        y2_pad = y2_pre - pad_top

        x1_orig = max(0.0, min(x1_pad / scale, W_orig))
        y1_orig = max(0.0, min(y1_pad / scale, H_orig))
        x2_orig = max(0.0, min(x2_pad / scale, W_orig))
        y2_orig = max(0.0, min(y2_pad / scale, H_orig))

        cx_norm = (x1_orig + x2_orig) / 2 / W_orig
        cy_norm = (y1_orig + y2_orig) / 2 / H_orig
        w_norm = (x2_orig - x1_orig) / W_orig
        h_norm = (y2_orig - y1_orig) / H_orig

        detections.append({
            'x1': round(x1_orig, 2),
            'y1': round(y1_orig, 2),
            'x2': round(x2_orig, 2),
            'y2': round(y2_orig, 2),
            'confidence': round(float(box.conf[0]), 4),
            'label': 'fracture',
            'cx_norm': round(cx_norm, 6),
            'cy_norm': round(cy_norm, 6),
            'w_norm': round(w_norm, 6),
            'h_norm': round(h_norm, 6),
        })

    annotated_bgr = cv2.cvtColor(r.plot(), cv2.COLOR_RGB2BGR)
    src = Path(image_path)
    ann_dir = Path(settings.MEDIA_ROOT) / 'annotated'
    ann_dir.mkdir(parents=True, exist_ok=True)
    ann_path = ann_dir / f'{src.stem}_ann{src.suffix}'
    cv2.imwrite(str(ann_path), annotated_bgr)

    conf_max = max((d['confidence'] for d in detections), default=None)

    return {
        'fracture_detectee': len(detections) > 0,
        'nb_detections': len(detections),
        'confiance_max': conf_max,
        'detections': detections,
        'image_annotee_path': str(ann_path),
    }
