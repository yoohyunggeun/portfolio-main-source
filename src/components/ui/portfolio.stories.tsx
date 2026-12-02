import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { HeroSlider } from './hero-slider';
import { ProjectSummaryCard } from './project-summary-card';
import { LoadingState } from './loading-state';
import { ThemeToggle } from './theme-toggle';
import { ParticleField } from './particle-field';

const meta = { title: 'Portfolio/v3.3', tags: ['autodocs'], parameters: { docs: { description: { component: '실제 페이지에서 사용하는 UI. 자료·권한은 합성 예시이며 운영 데이터에 연결하지 않습니다.' } } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const CentralSlider: Story = {
  render: () => <HeroSlider autoPlay={false} />,
  play: async ({ canvasElement }) => {
    canvasElement.dataset.playState = 'running';
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '다음 역량 카드' }));
    await expect(canvas.getByRole('button', { name: 'REPORT, 현재 카드' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'JAVA, 가운데로 이동' }));
    await expect(canvas.getByRole('button', { name: 'JAVA, 현재 카드' })).toHaveAttribute('aria-pressed', 'true');
    canvasElement.dataset.playState = 'passed';
  },
};
export const AutomaticSlider: Story = { render: () => <HeroSlider /> };
export const LockedMaterial: Story = { render: () => <div className="home-v33"><ProjectSummaryCard locked /></div> };
export const AllowedMaterial: Story = { render: () => <ProjectSummaryCard href="/work" label="개발 · 연동 / 예시" title="허용된 프로젝트" summary="실제 권한 확인 후 표시되는 카드의 합성 예시입니다." /> };
export const Loading: Story = { render: () => <LoadingState /> };
export const Theme: Story = { render: () => <ThemeToggle /> };
export const Particles: Story = { render: () => <div className="hero-v22" style={{ position: 'relative', height: 420, isolation: 'isolate' }}><ParticleField /><h1>BUILD · CONNECT · OPERATE</h1></div> };
