import { useId, useState } from "react"
import { useEditor, useNode } from "@craftjs/core"

import InfoHelper from "@/components/dashboard/info-helper"
import { EditorSettingRow } from "@/components/menu-editor/settings/editor-setting-row"
import { Switch } from "@/components/ui/switch"

/**
 * Replaces the node's `setProp` so that, while enabled, each change is also
 * applied to every node of the same type. All nodes are updated in one call to
 * keep it a single undo step.
 */
export function useApplyToAll() {
  const { id, name } = useNode(node => ({ name: node.data.name }))
  const { actions, query } = useEditor()
  // Craft mounts a separate settings tree per node, so this resets on selection.
  const [isApplyingToAll, setIsApplyingToAll] = useState(true)

  const setProp = <Props,>(update: (props: Props) => void) => {
    const targets = isApplyingToAll
      ? Object.entries(query.getNodes())
          .filter(([, node]) => node.data.name === name)
          .map(([key]) => key)
      : id
    actions.setProp(targets, update)
  }

  return { setProp, isApplyingToAll, setIsApplyingToAll }
}

export function ApplyToAllToggle({
  description,
  checked,
  onCheckedChange
}: {
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const switchId = useId()
  const descriptionId = useId()

  return (
    <div className="px-4 py-3">
      <EditorSettingRow
        label="Aplicar a todos"
        htmlFor={switchId}
        hint={<InfoHelper>{description}</InfoHelper>}
      >
        <Switch
          id={switchId}
          aria-describedby={descriptionId}
          className="sm:scale-75"
          checked={checked}
          onCheckedChange={onCheckedChange}
        />
      </EditorSettingRow>
      <span id={descriptionId} className="sr-only">
        {description}
      </span>
    </div>
  )
}
