import shutil
from pathlib import Path
from django.conf import settings


def generer_fichier_label(chemin_image: str, boxes: list) -> str:
    labels_dir = Path(settings.MEDIA_ROOT) / 'labels'
    labels_dir.mkdir(parents=True, exist_ok=True)

    nom_image = Path(chemin_image).stem
    label_path = labels_dir / f'{nom_image}.txt'

    with open(label_path, 'w') as f:
        for box in boxes:
            f.write(
                f"{box['class_id']} "
                f"{box['cx']:.6f} "
                f"{box['cy']:.6f} "
                f"{box['w_norm']:.6f} "
                f"{box['h_norm']:.6f}\n"
            )

    return str(label_path.relative_to(settings.MEDIA_ROOT))


def remplacer_fichier_image(src_abs: str, dst_rel: str) -> str:
    dst_abs = Path(settings.MEDIA_ROOT) / dst_rel
    dst_abs.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src_abs, str(dst_abs))
    return str(dst_abs)


def ajouter_au_nv_dataset(examen, image_examen, boxes: list, numero_incidence: int):
    from .models import NvDataset

    chemin_image = str(image_examen.image_originale)
    est_fracture = len(boxes) > 0
    chemin_reel = str(Path(settings.MEDIA_ROOT) / chemin_image)

    existant = NvDataset.objects.filter(image_examen=image_examen).first()

    if existant:
        if chemin_reel != str(Path(settings.MEDIA_ROOT) / existant.chemin_image):
            remplacer_fichier_image(chemin_reel, existant.chemin_image)
        generer_fichier_label(existant.chemin_image, boxes)
        return existant

    chemin_label = generer_fichier_label(chemin_image, boxes)

    return NvDataset.objects.create(
        examen=examen,
        image_examen=image_examen,
        nom_patient=examen.nom_patient,
        lateralite=examen.lateralite,
        numero_incidence=numero_incidence,
        chemin_image=chemin_image,
        chemin_reel=chemin_reel,
        chemin_label=chemin_label,
        est_fracture=est_fracture,
        boxes_json=boxes,
    )
