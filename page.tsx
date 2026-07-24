'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LarpEmpireWebhook() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [bulkWebhooks, setBulkWebhooks] = useState('');
  const [message, setMessage] = useState('');
  const [repeatCount, setRepeatCount] = useState(10);
  const [concurrency, setConcurrency] = useState(50);
  const [username, setUsername] = useState('LARP Empire');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [isBulk, setIsBulk] = useState(false);

  const addLog = (text: string, type: 'success' | 'error' = 'success') => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${type === 'error' ? '❌' : '✅'} ${text}`, ...prev]);
  };

  const sendWebhook = async (url: string, content: string) => {
    try {
      const payload = {
        username: username || 'LARP Empire',
        avatar_url: avatarUrl || undefined,
        content: content || undefined,
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        addLog(`Sent to ${url.slice(0, 40)}...`);
      } else {
        addLog(`Failed ${res.status} on ${url.slice(0, 40)}...`, 'error');
      }
    } catch (e) {
      addLog(`Error sending to ${url.slice(0, 40)}...`, 'error');
    }
  };

  const startSending = async () => {
    if (!message.trim()) {
      alert("Message is required");
      return;
    }
    setIsSending(true);
    setLogs([]);

    const urls = isBulk && bulkWebhooks.trim() 
      ? bulkWebhooks.trim().split('\n').filter(Boolean)
      : [webhookUrl];

    addLog(`Starting LARP Empire raid — ${repeatCount} repeats @ ${concurrency} concurrency`);

    for (let i = 0; i < repeatCount; i++) {
      if (!isSending) break;

      const promises = urls.slice(0, concurrency).map(url => 
        sendWebhook(url.trim(), message)
      );

      await Promise.all(promises);
      
      // delay mic ca să nu moară browser-ul
      if (i < repeatCount - 1) {
        await new Promise(r => setTimeout(r, 800));
      }
    }

    setIsSending(false);
    addLog('Raid completed.');
  };

  const stopSending = () => {
    setIsSending(false);
    addLog('Raid stopped by operator.');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-mono">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="text-4xl">🛡️</div>
            <h1 className="text-5xl font-bold tracking-tighter">LARP Empire</h1>
          </div>
          <div className="text-sm text-zinc-500">v0.1 • webhook utility</div>
        </div>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>Webhook Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Single URL */}
            <div>
              <Label>WEBHOOK URL</Label>
              <Input
                placeholder="https://discord.com/api/webhooks/..."
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="bg-zinc-950 border-zinc-700 mt-2"
              />
            </div>

            {/* Bulk Toggle */}
            <div className="flex items-center justify-between">
              <Label>BULK WEBHOOKS</Label>
              <Switch checked={isBulk} onCheckedChange={setIsBulk} />
            </div>

            {isBulk && (
              <div>
                <Label>Paste multiple webhook URLs (one per line)</Label>
                <Textarea
                  placeholder="https://discord.com/api/webhooks/..."
                  value={bulkWebhooks}
                  onChange={(e) => setBulkWebhooks(e.target.value)}
                  className="bg-zinc-950 border-zinc-700 h-28 mt-2"
                />
              </div>
            )}

            {/* Message */}
            <div>
              <Label>MESSAGE</Label>
              <Textarea
                placeholder="Enter your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-zinc-950 border-zinc-700 h-32 mt-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label>REPEAT COUNT (1-1000)</Label>
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  value={repeatCount}
                  onChange={(e) => setRepeatCount(Math.min(1000, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="bg-zinc-950 border-zinc-700"
                />
              </div>
              <div>
                <Label>CONCURRENCY</Label>
                <Input
                  type="number"
                  value={concurrency}
                  onChange={(e) => setConcurrency(parseInt(e.target.value) || 1)}
                  className="bg-zinc-950 border-zinc-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label>USERNAME</Label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-zinc-950 border-zinc-700"
                />
              </div>
              <div>
                <Label>AVATAR URL</Label>
                <Input
                  placeholder="https://media.discordapp.net/..."
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="bg-zinc-950 border-zinc-700"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Controls */}
        <div className="flex gap-4 mt-6">
          <Button 
            onClick={startSending} 
            disabled={isSending || (!webhookUrl && !bulkWebhooks)}
            size="lg"
            className="bg-white text-black hover:bg-zinc-200 flex-1"
          >
            {isSending ? 'RAID IN PROGRESS...' : 'SEND RAID →'}
          </Button>
          
          <Button 
            onClick={stopSending} 
            disabled={!isSending}
            variant="destructive"
            size="lg"
          >
            STOP
          </Button>

          <Button 
            onClick={() => { setLogs([]); setMessage(''); }}
            variant="outline"
            size="lg"
          >
            CLEAR ALL
          </Button>
        </div>

        {/* Live Preview */}
        <Card className="mt-8 bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>LIVE PREVIEW</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-xl">🛡️</div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{username}</span>
                  <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded">APP</span>
                </div>
                <p className="text-zinc-300 mt-1">{message || "Your message will show here..."}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Console */}
        <Card className="mt-6 bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>WEBHOOK CONSOLE</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80 bg-black p-4 rounded font-mono text-sm">
              {logs.length === 0 ? (
                <p className="text-zinc-500">Console ready. Launch the raid.</p>
              ) : (
                logs.map((log, i) => <div key={i} className="py-0.5">{log}</div>)
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
