/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import Label from "@/services/app/page/label";
import { sampleStore } from "../fixtures";

const query = Promise.resolve({});
const meta = {
  title: "쇼핑몰/라벨 새기기",
  parameters: {
    nextjs: { navigation: { pathname: "/label" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Label searchParams={query} />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "처음 모습" };
export const Engraved: Story = {
  name: "글과 포장을 고른 모습",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = await canvas.findByLabelText("새길 글");
    await userEvent.type(input, "Thank you");
    const [wrap] = sampleStore.products.find((item) => item.detail.label)!
      .detail.label!.wraps;
    const button = canvas.getByRole("button", { name: new RegExp(wrap.name) });
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByRole("img", { name: /라벨에 Thank you/ }),
    ).toBeVisible();
    await userEvent.type(input, " very very much");
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "장바구니에 담기" }),
    ).toBeDisabled();
  },
};
