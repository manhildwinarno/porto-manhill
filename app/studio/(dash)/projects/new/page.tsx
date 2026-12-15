import ProjectForm from "@/components/studio/ProjectForm";
import { saveProject } from "../../../actions";

export default function NewProjectPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">New project</h1>
      <p className="mt-1 text-sm text-white/50">
        Media memakai URL Cloudinary (tempel secure_url). Publish hanya jika header lengkap dan blok case study sesuai disiplin terisi.
      </p>
      <div className="mt-8">
        <ProjectForm action={saveProject} />
      </div>
    </div>
  );
}
