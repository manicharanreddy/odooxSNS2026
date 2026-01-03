import React, { useState } from 'react';
import { 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  IconButton,
  InputAdornment,
  Alert
} from '@mui/material';
import { ContentCopy as CopyIcon } from '@mui/icons-material';
import { generateShareableLink } from '../services/shareService';

const ShareItinerary = ({ tripId, tripName }) => {
  const [open, setOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleOpen = () => {
    setOpen(true);
    setShareLink('');
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setShareLink('');
    setCopied(false);
    setError('');
  };

  const generateLink = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await generateShareableLink(tripId);
      setShareLink(result.link);
    } catch (err) {
      setError('Failed to generate shareable link');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Button 
        variant="outlined" 
        onClick={handleOpen}
      >
        Share Itinerary
      </Button>
      
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Share "{tripName}"</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>}
          
          {!shareLink ? (
            <div>
              <p>Generate a shareable link for this itinerary. Anyone with the link will be able to view this trip.</p>
              <Button 
                variant="contained" 
                onClick={generateLink} 
                disabled={loading}
                sx={{ mt: 2 }}
              >
                {loading ? 'Generating...' : 'Generate Shareable Link'}
              </Button>
            </div>
          ) : (
            <div>
              <p>Anyone with this link can view your itinerary:</p>
              <TextField
                fullWidth
                value={shareLink}
                variant="outlined"
                margin="normal"
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={copyToClipboard}>
                        <CopyIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {copied && (
                <Alert severity="success" sx={{ mt: 1 }}>
                  Link copied to clipboard!
                </Alert>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ShareItinerary;