import React from 'react';
import {
  Box,
  Container,
  Typography,
  IconButton,
  Stack,
  Link
} from '@mui/material';

import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import YouTubeIcon from '@mui/icons-material/YouTube';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#ffffff',
        borderTop: '1px solid #e5e7eb',
        mt: 4 // ↓ reduced from 8
      }}
    >
      <Container maxWidth="xl">
        {/* CONTENT WRAPPER — aligns with header visually */}
        <Box
          sx={{
            maxWidth: 1280,
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            py: 5
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: '2fr 1fr 1fr'
              },
              gap: 5
            }}
          >
            {/* BRAND */}
            <Box>
              <Typography
                variant="h6"
                fontWeight={700}
                color="#1f2937"
                gutterBottom
              >
                Paceward
              </Typography>

              <Typography
                variant="body2"
                color="#6b7280"
                sx={{ maxWidth: 360 }}
              >
                Thương hiệu giày phong cách đô thị, tập trung vào
                sự thoải mái, bền bỉ và thẩm mỹ hiện đại cho nhịp
                sống năng động mỗi ngày.
              </Typography>

              {/* SOCIAL ICONS */}
              <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
                {[FacebookIcon, InstagramIcon, TwitterIcon, YouTubeIcon].map(
                  (Icon, index) => (
                    <IconButton
                      key={index}
                      component="a"
                      href="#"
                      sx={{
                        color: '#2563eb',
                        bgcolor: '#eff6ff',
                        '&:hover': { bgcolor: '#dbeafe' }
                      }}
                    >
                      <Icon />
                    </IconButton>
                  )
                )}
              </Stack>
            </Box>

            {/* CUSTOMER SUPPORT */}
            <Box>
              <Typography
                variant="subtitle1"
                fontWeight={600}
                color="#1f2937"
                gutterBottom
              >
                Hỗ trợ khách hàng
              </Typography>

              <Stack spacing={1}>
                <Link href="#" underline="hover" color="#2563eb">
                  Chính sách đổi trả
                </Link>
                <Link href="#" underline="hover" color="#2563eb">
                  Hướng dẫn mua hàng
                </Link>
                <Link href="#" underline="hover" color="#2563eb">
                  Câu hỏi thường gặp
                </Link>
              </Stack>
            </Box>

            {/* CONTACT */}
            <Box>
              <Typography
                variant="subtitle1"
                fontWeight={600}
                color="#1f2937"
                gutterBottom
              >
                Liên hệ
              </Typography>

              <Stack spacing={1}>
                <Link href="#" underline="hover" color="#2563eb">
                  Hotline: 1900 0000
                </Link>
                <Link href="#" underline="hover" color="#2563eb">
                  TP. Hồ Chí Minh
                </Link>
              </Stack>
            </Box>
          </Box>

          {/* COPYRIGHT */}
          <Box
            sx={{
              mt: 4,
              pt: 2,
              borderTop: '1px solid #e5e7eb',
              textAlign: 'center'
            }}
          >
            <Typography variant="caption" color="#9ca3af">
              © {new Date().getFullYear()} Paceward. All rights reserved.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
