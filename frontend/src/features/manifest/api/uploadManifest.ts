import storage from "../../../utils/storage.ts";
import { UploadAndLinkManifestDto } from "../types/types.ts";
import toast from "react-hot-toast";
import { t } from "i18next";

// The backend's limit for a manifest file (MANIFEST_MAX_FILE_SIZE), lower than
// VITE_MAX_UPLOAD_SIZE, which is the media limit.
const MANIFEST_MAX_UPLOAD_SIZE_MB = 5;

// Shows a message for every failure, then throws.
export const uploadManifest = async (
  createManifestDto: UploadAndLinkManifestDto,
) => {
  const token = storage.getToken();
  const formData = new FormData();
  formData.append("file", createManifestDto.file!);
  formData.append("idCreator", createManifestDto.idCreator.toString());

  let response: Response;
  try {
    response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/link-manifest-group/manifest/upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      },
    );
  } catch (error) {
    toast.error(t("manifestCreationFailed"));
    throw error;
  }

  if (!response.ok) {
    if (response.status === 413) {
      toast.error(t("fileTooLarge", { maxSize: MANIFEST_MAX_UPLOAD_SIZE_MB }));
    } else if (response.status === 400) {
      toast.error(t("manifestMustBeJson"));
    } else {
      toast.error(t("manifestCreationFailed"));
    }
    throw new Error(`Error: ${response.status}`);
  }

  const data = await response.json();
  return data;
};
