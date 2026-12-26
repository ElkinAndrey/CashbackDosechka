import { Flex, Spin } from "antd";

/** Показывается, пока при первом открытии читается база данных. */
export function AppFallback() {
  return (
    <Flex align="center" justify="center" style={{ minHeight: "100vh" }}>
      <Spin size="large" />
    </Flex>
  );
}
