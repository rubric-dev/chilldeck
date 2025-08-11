export const theme = {
  button: {
    defaultProps: {
      color: "black",
      className: "flex items-center justify-center gap-x-2 rounded-none",
    },
  },
  iconButton: {
    defaultProps: {
      color: "black",
      className: "flex items-center justify-center gap-x-2 rounded-none",
    },
  },
  typography: {
    defaultProps: {
      color: "black",
      className: "text-sm font-normal",
    },
  },
  chip: {
    defaultProps: {
      className: "rounded-full text-xs font-normal",
      size: "sm",
    },
  },
  dialog: {
    defaultProps: {
      size: "xs",
      dismiss: {
        outsidePress: false,
      },
      className: "text-black min-w-[480px] max-h-[80%]",
    },
  },
};
