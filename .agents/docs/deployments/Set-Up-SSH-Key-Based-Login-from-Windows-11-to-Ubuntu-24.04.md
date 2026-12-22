# 🔑 Set Up SSH Key-Based Login from Windows 11 to Ubuntu 24.04

Follow these steps to set up secure SSH key-based login from Windows to the Ubuntu VPS.

> ℹ️ Commands below are for **PowerShell** unless marked otherwise. Windows 11 ships OpenSSH (`ssh`, `ssh-keygen`) out of the box.
>
> For the **GitHub Actions SSH key** (`wsv-website-deploy-key`), see the [deployment doc](Deployment-&-Git-Workflow.md), 4.2; the steps for putting its public key on the VPS are the same as section 2️⃣ below.
>
> The wsv website runs under its own CloudPanel site, with **its own site user**. That site user is the account to put the GitHub Actions key on, and the one you log in as for the setup steps. Your personal key may already be installed for other users on this VPS; install it for this site user too.

## 1️⃣ Verify or Generate an SSH Key

1. Open **PowerShell**.

2. Check if an SSH key already exists:

   ```powershell
   ls $HOME\.ssh
   ```

   If you see **`id_ed25519`** and **`id_ed25519.pub`**, skip to section 2️⃣.

3. To create a new key (default name):

   ```powershell
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```

4. Or create a key with a custom name:

   ```powershell
   ssh-keygen -t ed25519 -C "your_email@example.com" -f $HOME\.ssh\{ssh-key-name}
   ```

   If you use a custom name, replace `id_ed25519` with that name in every command below.

5. Press **Enter** to accept the default file location, then set a **passphrase** for a personal key. To avoid typing it every time, use the Windows ssh-agent (run once in an **admin** PowerShell, then add the key in a normal one):

   ```powershell
   # admin PowerShell
   Get-Service ssh-agent | Set-Service -StartupType Automatic
   Start-Service ssh-agent

   # normal PowerShell
   ssh-add $HOME\.ssh\id_ed25519
   ```

   > Leave the passphrase **empty** only for automation keys (like `wsv-website-deploy-key`) that must work without a person typing it.

## 2️⃣ Copy Your Public Key to the VPS

Log in as the user you want to use the key with (for this project: the **wsv website site user**, `<site-user>` below).

### **Option A — `ssh-copy-id`**

Windows doesn't ship `ssh-copy-id`, but a standalone `ssh-copy-id.exe` works the same way. Check if you have one:

```powershell
Get-Command ssh-copy-id
```

If it's there, copy the key (you'll be asked for the site user's password once):

```powershell
ssh-copy-id -n -i $HOME\.ssh\id_ed25519.pub <site-user>@<vps>   # dry run: shows what it would do
ssh-copy-id -i $HOME\.ssh\id_ed25519.pub <site-user>@<vps>
```

- Always pass `-i` with the **`.pub`** file. Without it the tool picks a key from ssh-agent or `~/.ssh/id_*`, which may not be the one you want.
- It skips keys that are already installed (`-f` forces a copy anyway).
- If the key login in section 3️⃣ still asks for a password, fix the permissions on the VPS with step 5 of Option C.
- Another SSH port: add `-p 2222`.
- For the GitHub Actions key: `ssh-copy-id -i $HOME\.ssh\wsv-website-deploy-key.pub <site-user>@<vps>`.

### **Option B — One-liner from PowerShell**

Without `ssh-copy-id`, pipe the key over SSH instead (you'll be asked for the site user's password once):

```powershell
type $HOME\.ssh\id_ed25519.pub | ssh <site-user>@<vps> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

For the GitHub Actions key, use `$HOME\.ssh\wsv-website-deploy-key.pub` instead.

### **Option C — Manual Method**

1. Display your public key:

   ```powershell
   type $HOME\.ssh\id_ed25519.pub
   ```

   Copy the entire output (one line starting with `ssh-ed25519`).

2. Open a new terminal and log in with the site user's password:

   ```powershell
   ssh <site-user>@<vps>
   ```

3. On the VPS, make sure the `.ssh` folder exists with the right permissions:

   ```sh
   mkdir -p ~/.ssh && chmod 700 ~/.ssh
   ```

4. Edit the `authorized_keys` file (`nano` is preinstalled on Ubuntu; use `micro` if you have it):

   ```sh
   nano ~/.ssh/authorized_keys
   ```

   Paste your public key on its own line.

   - nano: save **Ctrl+O**, **Enter**, exit **Ctrl+X**
   - micro: save **Ctrl+S**, exit **Ctrl+Q**

5. Set the permissions (always, not only for a new file; SSH ignores the file if they're too open):

   ```sh
   chmod 600 ~/.ssh/authorized_keys
   ```

## 3️⃣ Test the SSH Key Login

From Windows:

```powershell
ssh -i $HOME\.ssh\id_ed25519 <site-user>@<vps>
```

If set up correctly, you **will not be prompted** for the site user's password (only for your key passphrase, if you set one and didn't add it to ssh-agent).

## 4️⃣ (Optional) Simplify Login with SSH Config

1. Edit or create the SSH config file on Windows:

   ```powershell
   notepad $HOME\.ssh\config
   ```

   Make sure the file is saved as `config` with **no** `.txt` extension.

2. Add an entry for the wsv website site user, next to any you have for other site users on the same VPS:

   ```
   Host wsv-website
       HostName <vps>
       User <site-user>
       IdentityFile ~/.ssh/id_ed25519
       IdentitiesOnly yes
   ```

3. Now you can connect with:

   ```powershell
   ssh wsv-website
   ```

   `scp` takes the same name.

## 5️⃣ (Optional) Disable Password Login for Security

> ⚠️ **Before you start:**
>
> - Confirm key login works, and keep your current SSH session open until you've tested a new one. Otherwise you could lock yourself out.
> - This needs `sudo`, which a CloudPanel site user usually doesn't have. Use the server's admin/root account.
> - It applies to **every** user on the server, including the other sites' users. Anyone who still logs in with a password must add a key first. If you already did this for another site on this VPS, it's done: just make sure your key is installed for the wsv website site user (section 2️⃣) **before** you need it, because its password login no longer works.

1. Check for drop-in files that override the main config. On Ubuntu 24.04, files in `/etc/ssh/sshd_config.d/` are read **first, and the first value wins**. Cloud images often ship `50-cloud-init.conf` with `PasswordAuthentication yes`:

   ```sh
   sudo grep -ri passwordauthentication /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
   ```

2. Set the values in the drop-in file if one exists (otherwise in `/etc/ssh/sshd_config`):

   ```sh
   sudo nano /etc/ssh/sshd_config.d/50-cloud-init.conf
   ```

   ```
   PasswordAuthentication no
   KbdInteractiveAuthentication no
   PubkeyAuthentication yes
   ```

3. Check the config for errors, then restart SSH:

   ```sh
   sudo sshd -t && sudo systemctl restart ssh
   ```

4. Verify the effective settings:

   ```sh
   sudo sshd -T | grep -Ei 'passwordauthentication|kbdinteractive|pubkeyauthentication'
   ```

5. From Windows, in a **new** terminal, confirm password login is refused and key login still works:

   ```powershell
   ssh -o PubkeyAuthentication=no <site-user>@<vps>   # should fail: Permission denied (publickey)
   ssh wsv-website                                      # should still log in
   ```

> ℹ️ **Password login already disabled** and the wsv website site user has no key yet? `ssh-copy-id` and Options B/C can't log in with the password. As root (or a user with `sudo`), append your public key to `/home/<site-user>/.ssh/authorized_keys`, then `chown -R <site-user>:<site-user> /home/<site-user>/.ssh`, `chmod 700` the folder, and `chmod 600` the file.

✅ Done! You now have secure SSH key login from Windows to the wsv website site user.
