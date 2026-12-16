import type { JSX } from "react"
import { Link } from "@tanstack/react-router"
import { PreviewLinks, PreviewNav } from "@/components/PreviewSwitcher"
import {
  studyPreviewGroups,
  studyPreviewNames,
  studyPreviews,
  type StudyPreviewName,
} from "./study-previews"

/** Links between seeded study session states, keeping the open course and mode. */
export function StudyPreviewSwitcher({
  courseId,
  current,
}: {
  courseId: string
  current: StudyPreviewName
}): JSX.Element {
  // Built here, not at module level, so production builds can drop the preview data entirely.
  const groups = Object.entries(studyPreviewGroups).map(([group, label]) => ({
    label,
    names: studyPreviewNames.filter(
      (name) => studyPreviews[name].group === group
    ),
  }))

  return (
    <PreviewNav
      label="Study session previews"
      className="flex flex-col gap-1.5"
    >
      {groups.map(({ label, names }) => (
        <div key={label} className="flex flex-wrap items-center gap-1">
          <span className="w-16 shrink-0 font-medium text-muted-foreground">
            {label}
          </span>
          <PreviewLinks
            names={names}
            current={current}
            describe={(name) => studyPreviews[name].description}
            renderLink={(name, props) => (
              <Link
                to="/study/$courseId"
                params={{ courseId }}
                from="/study/$courseId"
                search={(prev) => ({ ...prev, preview: name })}
                {...props}
              />
            )}
          />
        </div>
      ))}
      <p className="text-muted-foreground">
        {studyPreviews[current].description}
      </p>
    </PreviewNav>
  )
}
