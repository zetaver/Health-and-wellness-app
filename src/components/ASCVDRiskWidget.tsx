import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Grid,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Info,
  Assessment,
  Update,
  Favorite,
  Warning,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

import { ASCVDRiskProfile } from '@types/index';

interface ASCVDRiskWidgetProps {
  riskProfile: ASCVDRiskProfile;
  compact?: boolean;
  showDetails?: boolean;
  onRetake?: () => void;
}

const RISK_COLORS = {
  low: '#4caf50',
  borderline: '#ff9800', 
  intermediate: '#ff5722',
  high: '#f44336'
};

const RISK_BACKGROUNDS = {
  low: '#e8f5e8',
  borderline: '#fff3e0',
  intermediate: '#fce4ec',
  high: '#ffebee'
};

const ASCVDRiskWidget: React.FC<ASCVDRiskWidgetProps> = ({ 
  riskProfile, 
  compact = false, 
  showDetails = true,
  onRetake 
}) => {
  const navigate = useNavigate();

  const getRiskIcon = (category: string) => {
    switch (category) {
      case 'low': return <CheckCircle sx={{ color: RISK_COLORS.low }} />;
      case 'borderline': return <Warning sx={{ color: RISK_COLORS.borderline }} />;
      case 'intermediate': return <Warning sx={{ color: RISK_COLORS.intermediate }} />;
      case 'high': return <Cancel sx={{ color: RISK_COLORS.high }} />;
      default: return <Info />;
    }
  };

  const getRiskMessage = (risk: number, category: string) => {
    if (category === 'low') {
      return 'Your cardiovascular risk is low. Keep up the good work!';
    } else if (category === 'borderline') {
      return 'Your risk is borderline. Lifestyle changes can make a significant difference.';
    } else if (category === 'intermediate') {
      return 'Your risk is intermediate. Consider discussing treatment options with your doctor.';
    } else {
      return 'Your risk is high. Medical evaluation and treatment are strongly recommended.';
    }
  };

  const getTrendIcon = () => {
    // This would compare with previous assessments
    // For now, showing neutral
    return <TrendingFlat sx={{ color: 'text.secondary' }} />;
  };

  const riskData = [
    { name: 'Risk', value: riskProfile.tenYearRisk, fill: RISK_COLORS[riskProfile.riskCategory] },
    { name: 'Remaining', value: 100 - riskProfile.tenYearRisk, fill: '#e0e0e0' }
  ];

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card 
          sx={{ 
            bgcolor: RISK_BACKGROUNDS[riskProfile.riskCategory],
            border: `2px solid ${RISK_COLORS[riskProfile.riskCategory]}`,
            cursor: 'pointer'
          }}
          onClick={() => navigate('/ascvd-results')}
        >
          <CardContent sx={{ p: 2 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center" gap={1}>
                {getRiskIcon(riskProfile.riskCategory)}
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    ASCVD Risk
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {riskProfile.tenYearRisk.toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
              <Box textAlign="right">
                <Chip 
                  label={riskProfile.riskCategory.toUpperCase()}
                  size="small"
                  sx={{ 
                    bgcolor: RISK_COLORS[riskProfile.riskCategory],
                    color: 'white',
                    fontWeight: 'bold',
                    mb: 1
                  }}
                />
                <Typography variant="caption" display="block" color="text.secondary">
                  10-year risk
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box display="flex" alignItems="center" gap={2}>
              <Favorite color="error" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                ASCVD Risk Assessment
              </Typography>
              {getTrendIcon()}
            </Box>
            <Box display="flex" gap={1}>
              <Tooltip title="View detailed results">
                <IconButton 
                  size="small" 
                  onClick={() => navigate('/ascvd-results')}
                >
                  <Assessment />
                </IconButton>
              </Tooltip>
              <Tooltip title="Retake assessment">
                <IconButton 
                  size="small" 
                  onClick={onRetake || (() => navigate('/ascvd-assessment'))}
                >
                  <Update />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Grid container spacing={3} alignItems="center">
            {/* Risk Score Visualization */}
            <Grid item xs={12} md={6}>
              <Box textAlign="center">
                <Box position="relative" display="inline-block">
                  <ResponsiveContainer width={180} height={180}>
                    <PieChart>
                      <Pie
                        data={riskData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        startAngle={90}
                        endAngle={450}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {riskData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <RechartsTooltip formatter={(value: any) => [`${value}%`, '']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box
                    position="absolute"
                    top="50%"
                    left="50%"
                    sx={{
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center'
                    }}
                  >
                    <Typography variant="h4" sx={{ fontWeight: 700, color: RISK_COLORS[riskProfile.riskCategory] }}>
                      {riskProfile.tenYearRisk.toFixed(1)}%
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      10-year risk
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>

            {/* Risk Details */}
            <Grid item xs={12} md={6}>
              <Box>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  {getRiskIcon(riskProfile.riskCategory)}
                  <Chip 
                    label={`${riskProfile.riskCategory.toUpperCase()} RISK`}
                    sx={{ 
                      bgcolor: RISK_COLORS[riskProfile.riskCategory],
                      color: 'white',
                      fontWeight: 'bold'
                    }}
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {getRiskMessage(riskProfile.tenYearRisk, riskProfile.riskCategory)}
                </Typography>

                {/* Progress bar for visual risk level */}
                <Box sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="caption">Risk Level</Typography>
                    <Typography variant="caption">{riskProfile.tenYearRisk.toFixed(1)}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min(riskProfile.tenYearRisk * 2, 100)} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      bgcolor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: RISK_COLORS[riskProfile.riskCategory],
                        borderRadius: 4
                      }
                    }}
                  />
                </Box>

                {/* Additional metrics */}
                {(riskProfile.lifetimeRisk || riskProfile.riskAge) && (
                  <Grid container spacing={1}>
                    {riskProfile.lifetimeRisk && (
                      <Grid item xs={6}>
                        <Box textAlign="center" p={1} bgcolor="background.default" borderRadius={1}>
                          <Typography variant="h6" color="primary">{riskProfile.lifetimeRisk}%</Typography>
                          <Typography variant="caption">Lifetime Risk</Typography>
                        </Box>
                      </Grid>
                    )}
                    {riskProfile.riskAge && (
                      <Grid item xs={6}>
                        <Box textAlign="center" p={1} bgcolor="background.default" borderRadius={1}>
                          <Typography variant="h6" color="warning.main">{riskProfile.riskAge}</Typography>
                          <Typography variant="caption">Risk Age</Typography>
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Risk Enhancers Alert */}
          {riskProfile.riskEnhancers.length > 0 && (
            <Alert 
              severity="warning" 
              sx={{ mt: 2 }}
              icon={<Warning />}
            >
              <Typography variant="body2">
                <strong>{riskProfile.riskEnhancers.length} risk-enhancing factor{riskProfile.riskEnhancers.length > 1 ? 's' : ''} identified:</strong>
                {' '}{riskProfile.riskEnhancers.slice(0, 2).join(', ')}
                {riskProfile.riskEnhancers.length > 2 && ` and ${riskProfile.riskEnhancers.length - 2} more...`}
              </Typography>
            </Alert>
          )}

          {/* Treatment Recommendations Summary */}
          {showDetails && (
            <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Key Recommendations:
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    <strong>Statin:</strong> {
                      riskProfile.recommendations.statin === 'none' ? 'Not recommended' :
                      riskProfile.recommendations.statin === 'moderate' ? 'Moderate intensity' :
                      'High intensity'
                    }
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    <strong>Aspirin:</strong> {riskProfile.recommendations.aspirin ? 'Consider' : 'Not recommended'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Action Buttons */}
          <Box display="flex" gap={1} mt={3}>
            <Button 
              variant="contained" 
              size="small"
              onClick={() => navigate('/ascvd-results')}
              startIcon={<Assessment />}
            >
              View Full Results
            </Button>
            <Button 
              variant="outlined" 
              size="small"
              onClick={onRetake || (() => navigate('/ascvd-assessment'))}
              startIcon={<Update />}
            >
              Retake
            </Button>
          </Box>

          {/* Last Updated */}
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            Last updated: {new Date(riskProfile.calculatedAt).toLocaleDateString()}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ASCVDRiskWidget;