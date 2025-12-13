interface CardPaneProps {
    onFeedbackSubmit: (feedback: string) => void;
    onFeedbackCancel: () => void;
    onGlobalFeedbackSubmit: (feedback: string) => void;
    onGlobalFeedbackCancel: () => void;
}
export declare function CardPane({ onFeedbackSubmit, onFeedbackCancel, onGlobalFeedbackSubmit, onGlobalFeedbackCancel }: CardPaneProps): import("react/jsx-runtime").JSX.Element;
export {};
