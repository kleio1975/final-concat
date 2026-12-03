import { useCallback, useState } from 'react';
import { concatEngine } from './engine/concatEngine';
import { EditorScreen } from './screens/EditorScreen';
import { ProjectsScreen } from './screens/ProjectsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import type { EditorPanel, ModelInfo, ProjectSummary } from './types/concat';

type Route =
  | { name: 'projects' }
  | { name: 'settings' }
  | { name: 'editor'; projectId: string; initialPanel?: EditorPanel };

export function App() {
  const [projects, setProjects] = useState<ProjectSummary[]>(() => concatEngine.listProjects());
  const [route, setRoute] = useState<Route>(() =>
    projects.length > 0 ? { name: 'editor', projectId: projects[0].id } : { name: 'projects' }
  );
  const [models, setModels] = useState<ModelInfo[]>(() => concatEngine.listModels());

  const refreshProjects = useCallback(() => {
    setProjects(concatEngine.listProjects());
  }, []);

  const handleDownloadModel = (id: string) => {
    setModels((curr) => curr.map((m) => (m.id === id ? { ...m, downloading: true, progress: 0.08 } : m)));
    let p = 0.08;
    const timer = window.setInterval(() => {
      p += 0.18;
      if (p >= 1) {
        window.clearInterval(timer);
        setModels(concatEngine.setModelInstalled(id, true));
      } else {
        setModels((curr) => curr.map((m) => (m.id === id ? { ...m, downloading: true, progress: p } : m)));
      }
    }, 140);
  };

  const handleDeleteModel = (id: string) => {
    setModels(concatEngine.setModelInstalled(id, false));
  };

  if (route.name === 'settings') {
    return (
      <SettingsScreen
        models={models}
        onDownloadModel={handleDownloadModel}
        onDeleteModel={handleDeleteModel}
        onBack={() =>
          setRoute(projects.length > 0 ? { name: 'editor', projectId: projects[0].id } : { name: 'projects' })
        }
      />
    );
  }

  if (route.name === 'editor') {
    return (
      <EditorScreen
        projectId={route.projectId}
        initialPanel={route.initialPanel}
        onBack={() => {
          refreshProjects();
          setRoute({ name: 'projects' });
        }}
        onOpenSettings={() => setRoute({ name: 'settings' })}
        onProjectChange={(id) => {
          refreshProjects();
          setRoute({ name: 'editor', projectId: id });
        }}
      />
    );
  }

  return (
    <ProjectsScreen
      projects={projects}
      onOpenProject={(id) => setRoute({ name: 'editor', projectId: id })}
      onCreateProject={(name, width, height, initialPanel) => {
        const created = concatEngine.createProject(name, width, height);
        refreshProjects();
        setRoute({ name: 'editor', projectId: created.id, initialPanel });
      }}
      onRenameProject={(id, name) => {
        concatEngine.renameProject(id, name);
        refreshProjects();
      }}
      onDuplicateProject={(id) => {
        concatEngine.duplicateProject(id);
        refreshProjects();
      }}
      onDeleteProject={(id) => {
        concatEngine.deleteProject(id);
        refreshProjects();
      }}
      onOpenSettings={() => setRoute({ name: 'settings' })}
    />
  );
}

export default App;
