import { bodyBox, clamp, type Pose, type Point } from './physics';

export function followCamera(car: Pose, width: number, height: number) {
  return { centre: bodyBox(car), scale: clamp(Math.min(width, height) / 21, 14, 42),
    rotation: Math.PI / 2 - car.heading, x: width / 2, y: height * 0.62 + 28 };
}
export function screenPoint(point: Point, camera: ReturnType<typeof followCamera>): Point {
  const dx = point.x - camera.centre.x, dy = point.y - camera.centre.y;
  return { x: camera.x + camera.scale * (dx * Math.cos(camera.rotation) - dy * Math.sin(camera.rotation)),
    y: camera.y - camera.scale * (dx * Math.sin(camera.rotation) + dy * Math.cos(camera.rotation)) };
}
