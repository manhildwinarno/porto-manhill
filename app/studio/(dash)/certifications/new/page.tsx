import CertificationForm from "@/components/studio/CertificationForm";
import { saveCertification } from "../../../actions";

export default function NewCertificationPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">New certificate</h1>
      <div className="mt-8">
        <CertificationForm action={saveCertification} />
      </div>
    </div>
  );
}
