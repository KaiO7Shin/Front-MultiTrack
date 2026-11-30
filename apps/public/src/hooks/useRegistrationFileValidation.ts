import { useEffect, useState } from "react";
import { validateRegistrationFiles } from "../lib/participant";

export function useRegistrationFileValidation(
  identityFile: File | null,
  medicalFile: File | null,
  parentalFile: File | null,
) {
  const [checked, setChecked] = useState<{
    identityFile: File | null;
    medicalFile: File | null;
    parentalFile: File | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!identityFile && !medicalFile && !parentalFile) return;

    let active = true;
    void validateRegistrationFiles(identityFile, medicalFile, parentalFile).then((error) => {
      if (active) setChecked({ identityFile, medicalFile, parentalFile, error });
    });
    return () => { active = false; };
  }, [identityFile, medicalFile, parentalFile]);

  const isCurrent = checked?.identityFile === identityFile &&
    checked.medicalFile === medicalFile && checked.parentalFile === parentalFile;
  return {
    pending: Boolean(identityFile || medicalFile || parentalFile) && !isCurrent,
    error: isCurrent ? checked.error : null,
  };
}
