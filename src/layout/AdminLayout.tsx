import React, { useState } from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const { Sider, Content } = Layout;

export const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="z-shell">
      <Sider
        width={268}
        collapsedWidth={84}
        collapsed={collapsed}
        breakpoint="lg"
        onBreakpoint={(broken) => setCollapsed(broken)}
        className="z-sider"
        trigger={null}
      >
        <Sidebar collapsed={collapsed} />
      </Sider>
      <Layout className="z-main">
        <Header collapsed={collapsed} setCollapsed={setCollapsed} />
        <Content className="z-content">
          <div className="z-content__inner">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
