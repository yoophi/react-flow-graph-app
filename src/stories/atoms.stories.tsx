import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const meta = {
  title: "Atoms/Foundation",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button>
        Continue <ArrowRight aria-hidden="true" />
      </Button>
      <Button variant="outline">Secondary</Button>
      <Badge variant="accent">Ready</Badge>
    </div>
  ),
};
