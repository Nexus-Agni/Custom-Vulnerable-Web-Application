const express = require('express');
const router = express.Router();
const { exec } = require('child_process');

// VULNERABLE: Ping endpoint with command injection
router.post('/', (req, res) => {
  try {
    const { host } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No input validation
    // VULNERABLE: Direct command execution without sanitization
    
    if (!host) {
      return res.status(400).json({ error: 'Host is required' });
    }
    
    // VULNERABLE: Command injection vulnerability
    // This allows execution of arbitrary shell commands
    const command = `ping -c 4 ${host}`;
    
    console.log('Executing command:', command); // VULNERABLE: Logging user input
    
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('Command execution error:', error);
        return res.status(500).json({
          error: 'Command execution failed',
          message: error.message,
          stderr: stderr,
          command: command // VULNERABLE: Exposing executed command
        });
      }
      
      res.json({
        message: 'Ping completed',
        output: stdout,
        command: command // VULNERABLE: Exposing executed command
      });
    });
  } catch (error) {
    console.error('Ping endpoint error:', error);
    res.status(500).json({
      error: 'Ping failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: System info endpoint
router.get('/system', (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    // VULNERABLE: Multiple command injection points
    const commands = [
      'uname -a',
      'whoami',
      'pwd',
      'ls -la',
      'ps aux'
    ];
    
    let results = {};
    let completed = 0;
    
    commands.forEach(cmd => {
      exec(cmd, (error, stdout, stderr) => {
        results[cmd] = {
          output: stdout,
          error: stderr
        };
        
        completed++;
        
        if (completed === commands.length) {
          res.json({
            message: 'System information retrieved',
            results: results
          });
        }
      });
    });
  } catch (error) {
    console.error('System info error:', error);
    res.status(500).json({
      error: 'Failed to get system information',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Custom command execution
router.post('/execute', (req, res) => {
  try {
    const { command } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No input validation
    // VULNERABLE: Direct command execution
    
    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }
    
    // VULNERABLE: Extremely dangerous - allows any command execution
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('Command execution error:', error);
        return res.status(500).json({
          error: 'Command execution failed',
          message: error.message,
          stderr: stderr,
          command: command
        });
      }
      
      res.json({
        message: 'Command executed successfully',
        output: stdout,
        command: command
      });
    });
  } catch (error) {
    console.error('Execute command error:', error);
    res.status(500).json({
      error: 'Command execution failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: File operations via command injection
router.post('/file-operations', (req, res) => {
  try {
    const { operation, filename, content } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No input validation
    
    let command;
    
    switch (operation) {
      case 'read':
        command = `cat ${filename}`;
        break;
      case 'write':
        command = `echo "${content}" > ${filename}`;
        break;
      case 'delete':
        command = `rm ${filename}`;
        break;
      case 'list':
        command = `ls -la ${filename}`;
        break;
      default:
        return res.status(400).json({ error: 'Invalid operation' });
    }
    
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('File operation error:', error);
        return res.status(500).json({
          error: 'File operation failed',
          message: error.message,
          stderr: stderr,
          command: command
        });
      }
      
      res.json({
        message: 'File operation completed',
        output: stdout,
        command: command
      });
    });
  } catch (error) {
    console.error('File operations error:', error);
    res.status(500).json({
      error: 'File operations failed',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
