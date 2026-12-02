import { definePreview } from "@storybook/react-vite";
import "../src/main.css";

export default definePreview({
  addons: [],
  parameters: {
    layout: "padded",
  },
});
