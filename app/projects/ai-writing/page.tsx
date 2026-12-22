import ProjectIndex from '../../components/ProjectIndex';
import type { Gallery } from '../../components/galleries';
import data from './data.json';
import manifest from '../../generated/ai-writing.json';

export default function Page() {
  return (
    <ProjectIndex
      data={data}
      galleries={manifest.galleries as Gallery[]}
      logoSrc={manifest.logoSrc}
      totalProjects={manifest.totalProjects}
    />
  );
}
