import api from './api';


export const fetchProjectsApi = async () => {
  try {
    const { data } = await api.get('/projects');
    return data;
  } catch (err) {
    throw err;
  }
};

export const createProjectApi = async (payload) => {
  try {
    const { data } = await api.post('/projects', payload);
    return data;
  } catch (err) {
    return null;
  }
};

export const updateProjectApi = async (id, payload) => {
  try {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data;
  } catch (err) {
    return null;
  }
};

export const deleteProjectApi = async (id) => {
  try {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  } catch (err) {
    return null;
  }
};
