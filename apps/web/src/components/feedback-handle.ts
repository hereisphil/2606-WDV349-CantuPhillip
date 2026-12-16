import {
  createDialogHandle,
  type DialogHandle,
} from "@workspace/ui/components/dialog"

/** The app shell's feedback dialog, so the account menu opens it on any page. */
export const appFeedbackDialog: DialogHandle = createDialogHandle()
