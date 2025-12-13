interface LayoutProps {
    onFeedbackSubmit: (feedback: string) => void;
    onFeedbackCancel: () => void;
    onGlobalFeedbackSubmit: (feedback: string) => void;
    onGlobalFeedbackCancel: () => void;
}
export declare function Layout({ onFeedbackSubmit, onFeedbackCancel, onGlobalFeedbackSubmit, onGlobalFeedbackCancel }: LayoutProps): import("react/jsx-runtime").JSX.Element;
export {};
