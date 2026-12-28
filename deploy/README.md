# 部署说明

> 最后更新：2026-12-28（删除全部 Environment，仅用仓库级 Secret）

## 架构

```
push 到 main
  └─> GitHub Actions (.github/workflows/deploy.yml)
        ├─ 步骤 1：校验 SSH_PRIVATE_KEY 能否解析，打印公钥指纹
        └─ 步骤 2：appleboy/ssh-action 连服务器
                     cd $DEPLOY_PATH
                     git fetch origin main
                     git reset --hard origin/main
```

服务器：腾讯云 `111.230.199.107`（Ubuntu 22.04，nginx，web root `/var/www/chenen.club`）

## 必需的 Secrets（**仓库级**，不是环境级）

路径：仓库 → Settings → Secrets and variables → Actions → Repository secrets

| 名称 | 值 |
|---|---|
| `SSH_HOST` | `111.230.199.107` |
| `SSH_USER` | `ubuntu` |
| `SSH_PRIVATE_KEY` | 见下方「密钥」 |
| `DEPLOY_PATH` | `/var/www/chenen.club` |

### ⚠️ 只用仓库级 Secret，不要引入 Environment

**2026-12-28 已删除仓库里所有 Environment**（原有的 `SSH_PRIVATE_KEY` 和 `Production` 两个），
现在仓库没有任何环境，全部 Secret 都配在**仓库级**。

为什么不用 Environment：

1. workflow 没有声明 `environment:` 时，环境里的 Secret **根本不生效**，纯摆设
2. 一旦为了"规范"加上 `environment:`，GitHub 的规则是 `secrets` 上下文里
   **同名时环境级覆盖仓库级** —— 以后只更新仓库 Secret 就会静默失败
3. 环境名 `SSH_PRIVATE_KEY` 与 Secret 重名，极易误判

如果将来需要「生产部署需人工审批」，再新建一个语义清晰的环境（如 `production`），
配 Required reviewers，并在 workflow 里加 `environment: production`。

## 密钥

服务器上授权的公钥（`/home/ubuntu/.ssh/authorized_keys`）：

| 指纹 | 用途 |
|---|---|
| `SHA256:3RgCk54vwY3HT1NIh1KYv0F1w24xP7n5uKUfnTtyKAk` | **github-actions-deploy**（当前 Actions 使用） |
| `SHA256:USrY5RI3MPV7IKluWVF0WqKmGJc5NgCnjWnvqWDzCPE` | 管理用 RSA 钥匙 |
| `SHA256:Q1fIP3qKjbbYOqR/oSgc1AN0kkdFnxix9EQ+3NP94Ag` | 历史 deploy_key（未使用） |
| `SHA256:ltqYj9KJeCnaxnKnkstZZ5R2Iikh3WFs7C32WlYmTkY` | cline-deploy |

私钥在服务器 `/home/ubuntu/.ssh/github_actions_deploy`。

### 轮换密钥

```bash
# 1. 在服务器上生成新密钥
ssh ubuntu@111.230.199.107
ssh-keygen -t ed25519 -C github-actions-deploy -f ~/.ssh/github_actions_deploy_new -N ""

# 2. 追加公钥到 authorized_keys
cat ~/.ssh/github_actions_deploy_new.pub >> ~/.ssh/authorized_keys

# 3. 把私钥内容贴到 GitHub：Settings → Secrets → SSH_PRIVATE_KEY

# 4. 验证
ssh-keygen -lf ~/.ssh/github_actions_deploy_new.pub   # 记下指纹
# 然后到 Actions 页面点 Run workflow，日志里会打印指纹，对一下
```

## 排错

### 症状：`Connection closed by authenticating user ubuntu ... [preauth]`

服务器日志里**没有** `Failed publickey`，说明客户端提交了公钥但**不在 authorized_keys 里**。

对照实验：用一把未授权的密钥 ssh，会产生完全相同的日志行。

排查：

```bash
# 服务器上
ssh-keygen -lf /home/ubuntu/.ssh/authorized_keys   # 看有哪些公钥被授权
sudo grep "Accepted publickey" /var/log/auth.log   # 看 Actions 用的是哪把
```

### 症状：`ssh.ParsePrivateKey: ssh: no key found`

Secret 内容不完整。必须包含 `-----BEGIN OPENSSH PRIVATE KEY-----` 和
`-----END OPENSSH PRIVATE KEY-----` 两行，且换行是真实换行（不是 `\n` 字面量）。

### 症状：连上了但 `cd: no such file or directory`

`DEPLOY_PATH` 配错了，应为 `/var/www/chenen.club`。

## 手动部署（自动部署挂了时的兜底）

```bash
ssh ubuntu@111.230.199.107 git -C /var/www/chenen.club fetch origin main
ssh ubuntu@111.230.199.107 git -C /var/www/chenen.club reset --hard origin/main
```

## nginx 配置

见 `deploy/nginx-chenen.club.conf`，与服务器
`/etc/nginx/sites-available/chenen.club` 保持一致。

改动后：

```bash
sudo cp deploy/nginx-chenen.club.conf /etc/nginx/sites-available/chenen.club
sudo nginx -t && sudo systemctl reload nginx
```
