import type React from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import type { Behaviour, Persona, Problem } from "../models/Leia";
import type { RubricDefinition } from "../models/Rubric";

interface GeneratedLeiaPreview {
  spec?: {
    persona?: Persona | null;
    problem?: Problem | null;
    behaviour?: Behaviour | null;
  };
}

interface LeiaLivePreviewProps {
  leia: GeneratedLeiaPreview | null;
  rubric?: RubricDefinition | null;
  rubricEnabled?: boolean;
  onAddRubric?: () => void;
  onRemoveRubric?: () => void;
  title: string;
  onTitleChange: (value: string) => void;
  titleSuggested?: boolean;
  testAction: React.ReactNode;
  testDisabledReason?: string;
  readyToTest?: boolean;
  statusLabel?: string;
  canEditBehaviour?: boolean;
  onComponentClick?: (component: "persona" | "behaviour" | "problem" | "rubric") => void;
}

interface PreviewSectionProps {
  accent: string;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
  isBlocked?: boolean;
}

const truncate = (value?: string, length = 240) => {
  if (!value) return "";
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value;
};

const initialsOf = (value: string) => {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "L";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const PreviewSection: React.FC<PreviewSectionProps> = ({
  accent,
  icon,
  title,
  subtitle,
  headerAction,
  children,
  onClick,
  isBlocked,
}) => (
  <Paper
    variant="outlined"

    sx={{
      borderRadius: 2,
      overflow: "hidden",
      flexShrink: isBlocked ? 0 : 1,
      transition: onClick ? "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease" : undefined,
      ...(isBlocked && {
        bgcolor: "surfaces.subtle",
        borderColor: "divider",
      }),
      "&:hover": onClick
        ? { borderColor: "primary.main", boxShadow: "0 5px 16px rgba(15, 23, 42, 0.08)", transform: "translateY(-1px)" }
        : undefined,
      "&:focus-visible": onClick
        ? { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 }
        : undefined,
    }}
  >
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{ px: 1.5, py: 1.25, bgcolor: isBlocked ? "action.hover" : "surfaces.subtle", borderBottom: 1, borderColor: "divider" }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: 1,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          bgcolor: isBlocked ? "grey.300" : accent,
          color: isBlocked ? "grey.600" : "common.white",
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{title}</Typography>
        {subtitle && (
          <Typography noWrap sx={{ fontSize: 10, color: "text.disabled", fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace" }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {onClick && (
        <Button
          size="small"
          onClick={(event) => {
            event.stopPropagation();
            onClick();
          }}
          sx={{
            flexShrink: 0,
            textTransform: "none",
            minWidth: 0,
            px: 1.5,
            py: 0.4,
            fontSize: 12,
            fontWeight: 600,
            borderRadius: 999,
            bgcolor: "background.paper",
            border: 1,
            borderColor: "divider",
            color: "text.secondary",
            "&:hover": {
              bgcolor: accent,
              borderColor: accent,
              color: "common.white",
            },
          }}
        >
          Edit {title}
        </Button>
      )}
      {headerAction}
    </Stack>
    {isBlocked ? (
  <Box sx={{ p: 1.5, minWidth: 0 }}>
    <Typography
      variant="body2"
      color="text.disabled"
      fontStyle="italic"
    >
      You have to be advanced or admin to edit this component.
    </Typography>
  </Box>
) : (
  <Box sx={{ p: 1.5 }}>{children}</Box>
)}
  </Paper>
);

const EmptySection: React.FC<{ label?: string }> = ({
  label = "Waiting for the assistant to create this component.",
}) => (
  <Typography variant="body2" color="text.disabled" fontStyle="italic">
    {label}
  </Typography>
);

export const LeiaLivePreview: React.FC<LeiaLivePreviewProps> = ({
  leia,
  rubric,
  rubricEnabled = false,
  onAddRubric,
  onRemoveRubric,
  title,
  onTitleChange,
  titleSuggested = false,
  testAction,
  testDisabledReason,
  readyToTest,
  statusLabel,
  canEditBehaviour = true,
  onComponentClick,
}) => {
  const persona = leia?.spec?.persona;
  const problem = leia?.spec?.problem;
  const behaviour = leia?.spec?.behaviour;
  const displayName = title || persona?.spec?.fullName || "Untitled LEIA";
  const isReady = readyToTest ?? Boolean(persona && problem && behaviour);
  const chipLabel = statusLabel ?? (isReady ? "Ready to test" : "Draft");
  const widgetCount = problem?.spec?.widgets?.length ?? 0;
  const rubricCriteriaCount = rubric?.spec.sections.reduce(
    (total, section) => total + section.criteria.length,
    0,
  ) ?? 0;

  return (
    <Paper
      variant="outlined"
      sx={{
        height: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
        overflow: "hidden",
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1.5} sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
        <Avatar sx={{ width: 46, height: 46, bgcolor: "primary.main", fontSize: 15, fontWeight: 700 }}>
          {initialsOf(displayName)}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography variant="overline" color="text.secondary">Workbench preview</Typography>
            <Chip label={chipLabel} size="small" color={isReady ? "success" : "default"} variant={isReady ? "filled" : "outlined"} />
          </Stack>
          <TextField
            variant="standard"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Untitled LEIA"
            fullWidth
            inputProps={{ "aria-label": "LEIA title" }}
            helperText={titleSuggested ? "Suggested by the assistant" : undefined}
            sx={{
              mt: -0.25,
              "& .MuiInputBase-input": { fontSize: 17, fontWeight: 700, letterSpacing: "-0.015em", py: 0.25 },
              "& .MuiFormHelperText-root": { ml: 0, mt: 0.5, fontSize: 10 },
            }}
          />
        </Box>
      </Stack>

      <Box sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
        <Typography sx={{ display: "inline-flex", py: 1, borderBottom: 2, borderColor: "primary.main", fontSize: 12, fontWeight: 700 }}>
          Overview
        </Typography>
      </Box>

      <Stack
        spacing={1.5}
        sx={{ flex: 1, minHeight: 0, minWidth: 0, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", p: 1.5 }}
      >
        <PreviewSection
          accent="#7C3AED"
          icon={<PersonOutlineIcon sx={{ fontSize: 17 }} />}
          title="Persona"
          subtitle={persona?.metadata?.name}
          onClick={persona ? () => onComponentClick?.("persona") : undefined}
        >
          {persona ? (
            <Stack spacing={1}>
              <Typography variant="body2" fontWeight={700}>{persona.spec.fullName || persona.metadata.name}</Typography>
              {persona.spec.personality && <Typography variant="caption" color="text.secondary">{truncate(persona.spec.personality, 120)}</Typography>}
              {persona.spec.description && <Typography variant="body2" color="text.secondary">{truncate(persona.spec.description, 180)}</Typography>}
            </Stack>
          ) : <EmptySection />}
        </PreviewSection>

        <PreviewSection
          accent="#0EA5E9"
          icon={<PsychologyOutlinedIcon sx={{ fontSize: 17 }} />}
          title="Behaviour"
          subtitle={behaviour?.metadata?.name}
          onClick={behaviour && canEditBehaviour ? () => onComponentClick?.("behaviour") : undefined}
          isBlocked={!canEditBehaviour}
        >
          {behaviour ? (
            <Stack spacing={1}>
              {behaviour.spec.role && <Typography variant="body2" fontWeight={700}>{behaviour.spec.role}</Typography>}
              {behaviour.spec.process?.length > 0 && (
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                  {behaviour.spec.process.map((process) => <Chip key={process} label={process} size="small" sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.subtle" }} />)}
                </Stack>
              )}
              {behaviour.spec.description && <Typography variant="body2" color="text.secondary">{truncate(behaviour.spec.description, 180)}</Typography>}
            </Stack>
          ) : <EmptySection />}
        </PreviewSection>

        <PreviewSection
          accent="#16A34A"
          icon={<ExtensionOutlinedIcon sx={{ fontSize: 17 }} />}
          title="Problem"
          subtitle={problem?.metadata?.name}
          onClick={problem ? () => onComponentClick?.("problem") : undefined}
        >
          {problem ? (
            <Stack spacing={1}>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {problem.spec.solutionFormat && <Chip label={problem.spec.solutionFormat} size="small" sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.accent", color: "primary.dark" }} />}
                {widgetCount > 0 && <Chip label={`${widgetCount} ${widgetCount === 1 ? "widget" : "widgets"}`} size="small" sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.subtle" }} />}
              </Stack>
              {problem.spec.description && <Typography variant="body2" color="text.secondary">{truncate(problem.spec.description, 220)}</Typography>}
              {problem.spec.details && <Typography variant="caption" color="text.secondary">{truncate(problem.spec.details, 140)}</Typography>}
            </Stack>
          ) : <EmptySection />}
        </PreviewSection>

        {rubricEnabled || rubric ? (
          <PreviewSection
            accent="#D97706"
            icon={<FactCheckOutlinedIcon sx={{ fontSize: 17 }} />}
            title="Rubric"
            subtitle={rubric?.metadata.name}
            onClick={() => onComponentClick?.("rubric")}
            headerAction={
              onRemoveRubric ? (
                <Tooltip title="Remove rubric">
                  <IconButton
                    size="small"
                    aria-label="Remove rubric"
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveRubric();
                    }}
                    sx={{ color: "text.secondary" }}
                  >
                    <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              ) : undefined
            }
          >
            {rubric ? (
              <Stack spacing={1}>
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                  <Chip
                    label={`${rubric.spec.sections.length} ${rubric.spec.sections.length === 1 ? "section" : "sections"}`}
                    size="small"
                    sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.subtle" }}
                  />
                  <Chip
                    label={`${rubricCriteriaCount} ${rubricCriteriaCount === 1 ? "criterion" : "criteria"}`}
                    size="small"
                    sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.subtle" }}
                  />
                  {rubric.spec.evaluationPrompt && (
                    <Chip
                      label="Custom prompt"
                      size="small"
                      sx={{ height: 20, fontSize: 10, bgcolor: "surfaces.accent", color: "primary.dark" }}
                    />
                  )}
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Click to edit evaluation prompt, Markdown, or JSON.
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Rubric enabled for the assistant. Ask the AI to generate one or click here to edit manually.
              </Typography>
            )}
          </PreviewSection>
        ) : onAddRubric ? (
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            fullWidth
            startIcon={<AddOutlinedIcon fontSize="small" />}
            onClick={onAddRubric}
            sx={{
              borderStyle: "dashed",
              borderColor: "divider",
              color: "text.secondary",
              py: 1,
              textTransform: "none",
              "&:hover": { borderColor: "primary.main", color: "primary.main", bgcolor: "surfaces.subtle" },
            }}
          >
            Add evaluation rubric (optional)
          </Button>
        ) : null}
      </Stack>

      <Divider />
      <Box sx={{ p: 1.5 }}>
        {testDisabledReason ? (
          <Stack spacing={0.75}>
            <Tooltip title={testDisabledReason}>
              <Box component="span" sx={{ display: "block", width: "100%" }}>
                {testAction}
              </Box>
            </Tooltip>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center" }}>
              {testDisabledReason}
            </Typography>
          </Stack>
        ) : (
          testAction
        )}
      </Box>
    </Paper>
  );
};

export default LeiaLivePreview;
