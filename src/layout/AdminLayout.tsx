import React, { useState } from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const { Sider, Content } = Layout;

export const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="app-root">
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          width={252}
          collapsedWidth={72}
          collapsed={collapsed}
          breakpoint="lg"
          onBreakpoint={(broken) => {
            if (broken) setCollapsed(true);
          }}
          className="app-sider"
          style={{ position: 'sticky', top: 0, height: '100vh' }}
        >
          <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </Sider>

        <Layout className="app-main">
          <div className="app-header-wrap">
            <Header collapsed={collapsed} setCollapsed={setCollapsed} />
          </div>
          <Content className="app-content">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </div>
  );
};
