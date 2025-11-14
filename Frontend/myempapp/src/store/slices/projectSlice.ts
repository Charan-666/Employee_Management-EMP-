import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Project } from '../../types';

interface ProjectState {
  projects: Project[];
  employeeProjects: Project[];
  performanceData: any;
  loading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  employeeProjects: [],
  performanceData: null,
  loading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  'project/fetchProjects',
  async () => {
    const response = await api.get('/project');
    return response.data;
  }
);

export const fetchEmployeeProjects = createAsyncThunk(
  'project/fetchEmployeeProjects',
  async (employeeId: number) => {
    const response = await api.get(`/project/employee/${employeeId}`);
    return response.data;
  }
);

export const createProject = createAsyncThunk(
  'project/createProject',
  async (projectData: Partial<Project>) => {
    const response = await api.post('/project', projectData);
    return response.data;
  }
);

export const assignEmployeeToProject = createAsyncThunk(
  'project/assignEmployee',
  async ({ projectId, employeeId, roleOnProject }: { projectId: number; employeeId: number; roleOnProject: string }) => {
    console.log('Redux slice sending:', { projectId, employeeId, roleOnProject });
    const response = await api.post(`/project/${projectId}/assign`, 
      { employeeId, roleOnProject },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  }
);

export const updateProject = createAsyncThunk(
  'project/updateProject',
  async ({ id, data }: { id: number; data: any }) => {
    const updateData = {
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate
    };
    const response = await api.put(`/project/${id}`, updateData);
    return response.data;
  }
);

export const deleteProject = createAsyncThunk(
  'project/deleteProject',
  async (projectId: number) => {
    await api.delete(`/project/${projectId}`);
    return projectId;
  }
);

export const releaseEmployeeFromProject = createAsyncThunk(
  'project/releaseEmployee',
  async ({ projectId, employeeId }: { projectId: number; employeeId: number }) => {
    const response = await api.delete(`/project/${projectId}/release/${employeeId}`);
    return response.data;
  }
);

export const updateProjectStatus = createAsyncThunk(
  'project/updateProjectStatus',
  async ({ projectId, status }: { projectId: number; status: number }) => {
    const response = await api.put(`/project/${projectId}/status`, { status });
    return response.data;
  }
);

export const fetchEmployeeProjectPerformance = createAsyncThunk(
  'project/fetchEmployeeProjectPerformance',
  async (employeeId: number) => {
    const response = await api.get(`/project/employee/${employeeId}/performance`);
    return response.data;
  }
);

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch projects';
      })
      .addCase(fetchEmployeeProjects.fulfilled, (state, action) => {
        state.employeeProjects = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.push(action.payload);
      })
      .addCase(assignEmployeeToProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p.projectId === action.payload.projectId);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p.projectId === action.payload.projectId);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter(p => p.projectId !== action.payload);
      })
      .addCase(releaseEmployeeFromProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p.projectId === action.payload.projectId);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
      })
      .addCase(updateProjectStatus.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p.projectId === action.payload.projectId);
        if (index !== -1) {
          state.projects[index] = { ...state.projects[index], ...action.payload };
        }
        const empIndex = state.employeeProjects.findIndex(p => p.projectId === action.payload.projectId);
        if (empIndex !== -1) {
          state.employeeProjects[empIndex] = { ...state.employeeProjects[empIndex], ...action.payload };
        }
      })
      .addCase(fetchEmployeeProjectPerformance.fulfilled, (state, action) => {
        state.performanceData = action.payload;
      });
  },
});

export const { clearError } = projectSlice.actions;
export default projectSlice.reducer;