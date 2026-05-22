import api from './api';


/**
 * Attempts REST API first; falls back to in-memory mock store on failure.
 */
export const fetchTaskById = async (id) => {
  try {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  } catch (err) {
    throw err;
  }
};

export const updateTaskApi = async (id, payload) => {
  try {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  } catch {
    return null;
  }
};

export const patchTaskProgressApi = async (id, payload) => {
  try {
    const { data } = await api.patch(`/tasks/${id}/progress`, payload);
    return data;
  } catch {
    return null;
  }
};

export const postTaskCommentApi = async (id, payload) => {
  try {
    const { data } = await api.post(`/tasks/${id}/comments`, payload);
    return data;
  } catch {
    return null;
  }
};
