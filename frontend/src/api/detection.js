import api from './axios';

export async function analyzeExamen({ nomPatient, lateralite = 'G', fichiers }) {
  const formData = new FormData();
  formData.append('nom_patient', nomPatient);
  formData.append('lateralite', lateralite);
  fichiers.forEach((f) => formData.append('images', f));

  const { data } = await api.post('/detection/analyze/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getExamen(examenId) {
  const { data } = await api.get(`/detection/examens/${examenId}/`);
  return data;
}

export async function getHistorique() {
  const { data } = await api.get('/detection/historique/');
  return data;
}

export async function validerExamen(examenId) {
  const { data } = await api.post('/detection/valider/', { examen_id: examenId });
  return data;
}

export async function enregistrerCorrection({ examenId, corrections }) {
  const { data } = await api.post('/detection/corrections/enregistrer/', {
    examen_id: examenId,
    corrections,
  });
  return data;
}
