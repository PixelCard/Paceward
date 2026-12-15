import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, IconButton, useTheme, useMediaQuery, Tooltip
} from '@mui/material';

import useLogout from '../../hooks/useLogout';
// Import icons from MUI
import DashboardIcon from '@mui/icons-material/Dashboard'; 
import CategoryIcon from '@mui/icons-material/Category';     
import Inventory2Icon from '@mui/icons-material/Inventory2'; 
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';       
import SecurityIcon from '@mui/icons-material/Security';   
import SettingsIcon from '@mui/icons-material/Settings';   
import LogoutIcon from '@mui/icons-material/Logout';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import BusinessIcon from '@mui/icons-material/Business';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import BarChartIcon from '@mui/icons-material/BarChart';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';

// Drawer widths
const DRAWER_WIDTH_EXPANDED = 280;
const DRAWER_WIDTH_COLLAPSED = 88;
const Sidebar = ({ activeTab, onSelectTab, isMobileOpen, setIsMobileOpen, basePath = "/home" }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const logout = useLogout();

  // Check desktop breakpoint (lg and up)
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  
  // Collapse state (desktop only)
  const [isCollapsed, setIsCollapsed] = useState(false);

  

  // Current drawer width
  const currentWidth = (isDesktop && isCollapsed) ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH_EXPANDED;

  // Menu items
  const menuItems = [
    { id: "overview", label: "Overview", icon: <DashboardIcon /> },
    { id: "categories", label: "Categories", icon: <CategoryIcon /> },
    { id: "providers", label: "Providers", icon: <BusinessIcon /> },
    { id: "products", label: "Products", icon: <Inventory2Icon /> },
    { id: "inactive-products", label: "SP Inactive", icon: <DeleteForeverIcon /> },
    { id: "orders", label: "Orders", icon: <ShoppingCartIcon /> },
    { id: "vouchers", label: "Vouchers", icon: <LocalOfferIcon /> },
    { id: "questions", label: "Q&A", icon: <QuestionAnswerIcon /> },
    { id: "statistics", label: "Statistics", icon: <BarChartIcon /> },
    { id: "customers", label: "Customers", icon: <PeopleIcon /> },
    { id: "roles", label: "Roles", icon: <SecurityIcon /> },
    { id: "settings", label: "Settings", icon: <SettingsIcon /> },
    { id: "accounts", label: "Accounts", icon: <ManageAccountsIcon /> }
  ];

  // Sidebar content
  const getTabPath = (tabId) => {
    if (tabId === 'overview') return basePath;
    return `${basePath}?tab=${encodeURIComponent(tabId)}`;
  };

  const handleMenuClick = (tabId) => {
    if (typeof onSelectTab === 'function') {
      onSelectTab(tabId);
    }

    navigate(getTabPath(tabId));

    if (!isDesktop && typeof setIsMobileOpen === 'function') {
      setIsMobileOpen(false);
    }
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflowX: 'hidden' }}>
      
      {/* 1. Logo section and toggle button */}
      <Box sx={{ 
          p: 2, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: (isDesktop && isCollapsed) ? 'center' : 'space-between',
          minHeight: 64
      }}>
        {/* Logo text - hidden when collapsed */}
        {(!isDesktop || !isCollapsed) && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 800,
                background: 'linear-gradient(to right, #2563eb, #4f46e5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mr: 1,
                fontSize: '1.25rem'
              }}
            >
              Paceward.
            </Typography>
            <Box 
                sx={{ 
                    bgcolor: '#f1f5f9', 
                    color: '#475569', 
                    px: 0.8, py: 0.2, 
                    borderRadius: 1, 
                    fontSize: '0.7rem', 
                    fontWeight: 'bold' 
                }}
            >
                Admin
            </Box>
          </Box>
        )}

        {/* Compact logo - shown only when collapsed */}
        {(isDesktop && isCollapsed) && (
          <Box component="img" src={import.meta.env.BASE_URL + 'paceward.svg'} alt="Paceward" sx={{ width: 40, height: 40 }} />
        )}

        {/* Toggle button (desktop only) */}
        {isDesktop && !isCollapsed && (
          <IconButton onClick={() => setIsCollapsed(true)} size="small">
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>

      {/* Expand button when collapsed */}
      {(isDesktop && isCollapsed) && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
            <IconButton onClick={() => setIsCollapsed(false)} size="small">
                <ChevronRightIcon />
            </IconButton>
          </Box>
      )}

      <Divider sx={{ mb: 2, mx: 2 }} />

      {/* 2. Menu links */}
      <List sx={{ flexGrow: 1, px: (isDesktop && isCollapsed) ? 1 : 2 }}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <ListItem key={item.id} disablePadding sx={{ mb: 1, display: 'block' }}>
              <Tooltip title={(isDesktop && isCollapsed) ? item.label : ""} placement="right" arrow>
                <ListItemButton
                  selected={isActive}
                  onClick={() => handleMenuClick(item.id)}
                  sx={{
                    borderRadius: 3,
                    minHeight: 48,
                    justifyContent: (isDesktop && isCollapsed) ? 'center' : 'initial',
                    px: 2.5,
                    // Active style
                    '&.Mui-selected': {
                      bgcolor: '#eff6ff', 
                      color: '#1d4ed8',
                      '&:hover': { bgcolor: '#dbeafe' },
                      '& .MuiListItemIcon-root': { color: '#1d4ed8' },
                    },
                    // Default style
                    '&:not(.Mui-selected)': {
                      color: '#475569',
                      '&:hover': { bgcolor: '#f8fafc', color: '#0f172a' },
                    }
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      minWidth: 0,
                      mr: (isDesktop && isCollapsed) ? 0 : 2,
                      justifyContent: 'center',
                      color: 'inherit' 
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  
                  {/* Hide text when collapsed */}
                  <ListItemText 
                    primary={item.label} 
                    primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, fontSize: '0.95rem' }} 
                    sx={{ 
                        opacity: (isDesktop && isCollapsed) ? 0 : 1, 
                        display: (isDesktop && isCollapsed) ? 'none' : 'block' 
                    }}
                  />
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* 3. Footer / user profile */}
      <Box sx={{ p: (isDesktop && isCollapsed) ? 1 : 3, borderTop: '1px solid #f1f5f9' }}>
        <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            flexDirection: (isDesktop && isCollapsed) ? 'column' : 'row',
            mb: (isDesktop && isCollapsed) ? 2 : 3,
            gap: 2
        }}>
          <Avatar 
            sx={{ 
                bgcolor: '#e2e8f0', 
                color: '#475569', 
                fontWeight: 'bold',
                width: 40, height: 40,
                border: '2px solid white',
                boxShadow: 1
            }}
          >
            A
          </Avatar>
          
          {(!isDesktop || !isCollapsed) && (
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#1e293b', whiteSpace: 'nowrap' }}>
                  Admin User
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', whiteSpace: 'nowrap' }}>
                  admin@urban.com
              </Typography>
            </Box>
          )}
        </Box>

            <Tooltip title={(isDesktop && isCollapsed) ? "Logout" : ""} placement="right">
             <IconButton 
                      onClick={logout}
                      color="error" 
                      sx={{ 
                          width: (isDesktop && isCollapsed) ? 48 : '100%', // Keep icon-only width when collapsed
                          height: 48,
                          mx: 'auto', // Center when collapsed
                          borderRadius: 2,
                          bgcolor: (isDesktop && isCollapsed) ? 'transparent' : '#fff1f2',
                          '&:hover': { bgcolor: '#ffe4e6' },
                          justifyContent: (isDesktop && isCollapsed) ? 'center' : 'flex-start',
                          gap: 2,
                          px: (isDesktop && isCollapsed) ? 0 : 2
                      }}
                  >
                      <LogoutIcon sx={{ fontSize: 20 }}/>
                      {(!isDesktop || !isCollapsed) && (
                          <Typography variant="body2" fontWeight={600} sx={{ color: '#e11d48' }}>
                              Logout
                          </Typography>
                      )}
                  </IconButton>
            </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box 
        component="nav" 
        sx={{ 
            width: { lg: currentWidth }, 
            flexShrink: { lg: 0 },
            transition: 'width 0.3s ease' // Hiá»‡u á»©ng mÆ°á»£t khi co giÃ£n
        }}
    >
      {/* MOBILE DRAWER: Giá»¯ nguyÃªn nhÆ° cÅ© */}
      <Drawer
        variant="temporary"
        open={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        ModalProps={{ keepMounted: true }} 
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH_EXPANDED },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* DESKTOP DRAWER: Cáº­p nháº­t width Ä‘á»™ng */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: currentWidth, // Width thay Ä‘á»•i theo state
            borderRight: '1px solid #e2e8f0',
            transition: 'width 0.3s ease', // Hiá»‡u á»©ng mÆ°á»£t
            overflowX: 'hidden'
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;



