import { 
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./ui/alert-dialog";
import { useAlertStore } from "../hooks/useAlertStore";
import { Shield, Info, AlertTriangle, CheckCircle2 } from "lucide-react";

export function GlobalAlertDialog() {
  const { 
    isOpen, 
    title, 
    description, 
    type, 
    actionLabel, 
    cancelLabel,
    onAction, 
    onCancel,
    hideAlert 
  } = useAlertStore();

  const handleAction = () => {
    if (onAction) onAction();
    hideAlert();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    hideAlert();
  };

  const IconMap = {
    error: Shield,
    info: Info,
    warning: AlertTriangle,
    success: CheckCircle2,
  };

  const ColorMap = {
    error: "text-destructive bg-destructive/10",
    info: "text-blue-500 bg-blue-500/10",
    warning: "text-orange-500 bg-orange-500/10",
    success: "text-green-500 bg-green-500/10",
  };

  const Icon = IconMap[type] || Shield;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && hideAlert()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className={`${ColorMap[type]} w-16 h-16 rounded-2xl flex items-center justify-center mb-4 mx-auto sm:mx-0`}>
             <Icon className="w-8 h-8" />
          </div>
          <AlertDialogTitle className={type === 'error' ? "text-destructive" : ""}>
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {cancelLabel && (
            <AlertDialogCancel onClick={handleCancel}>
              {cancelLabel}
            </AlertDialogCancel>
          )}
          <AlertDialogAction 
            onClick={handleAction}
            className={type === 'error' ? "bg-destructive hover:bg-destructive/90 shadow-destructive/20" : ""}
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
