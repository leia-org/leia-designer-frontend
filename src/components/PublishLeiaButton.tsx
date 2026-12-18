import { useState } from "react";
import PublishOutlinedIcon from "@mui/icons-material/PublishOutlined";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { toast } from "react-toastify";
import api from "../lib/axios";
import type { Leia } from "../models/Leia";

interface Props {
  leia: Leia;
  role?: string;
  onPublished: () => void;
}

export function PublishLeiaButton({ leia, role, onPublished }: Props) {
  const [open, setOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  if (role !== "admin" || leia.isPublished !== false) return null;

  const publish = async () => {
    setPublishing(true);
    try {
      await api.patch("/api/v1/leias/" + leia.id + "/publish");
      setOpen(false);
      toast.success("LEIA published successfully");
      onPublished();
    } catch {
      toast.error("Could not publish this LEIA. Check its linked resources and try again.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <>
      <Button size="small" variant="outlined" startIcon={<PublishOutlinedIcon />} onClick={() => setOpen(true)}>
        Publish
      </Button>
      <Dialog open={open} onClose={() => !publishing && setOpen(false)} maxWidth="xs">
        <DialogTitle>Publish LEIA?</DialogTitle>
        <DialogContent>
          Everyone will be able to access <strong>{leia.metadata.name} (v{leia.metadata.version})</strong>
          {" "}and its persona, behaviour, problem and any linked rubric.
        </DialogContent>
        <DialogActions>
          <Button disabled={publishing} onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={publishing} variant="contained" onClick={publish}>
            {publishing ? "Publishing..." : "Publish LEIA"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
