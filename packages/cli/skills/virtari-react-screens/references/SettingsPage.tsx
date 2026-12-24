import { useState } from "react";
import "../virtari/styles/index.css";
import { Main, Section, Stack, Cluster } from "../virtari/components/layout";
import { Heading, Text } from "../virtari/components/text";
import { Button } from "../virtari/components/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "../virtari/components/card";
import { InputField } from "../virtari/components/input";
import { TextareaField } from "../virtari/components/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectField,
} from "../virtari/components/select";
import { Switch } from "../virtari/components/switch";
import { Slider } from "../virtari/components/slider";
import { Label } from "../virtari/components/label";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "../virtari/components/alert-dialog";
import { Icon, IconTrash, IconExternalLink } from "../virtari/components/icons";
import "./SettingsPage.css";

export function SettingsPage() {
  const [role, setRole] = useState("editor");
  const [notifications, setNotifications] = useState(true);
  const [volume, setVolume] = useState([60]);

  return (
    <Main padding="lg" gutter="md" width="md">
      <Stack gap="lg">
        <Cluster justify="between" align="center" gap="lg">
          <Stack gap="xs">
            <Heading level={1} size="7">
              Settings
            </Heading>
            <Text tone="muted">Manage your profile and preferences.</Text>
          </Stack>
          <Button rightSection={<Icon icon={IconExternalLink} size="sm" />}>
            View public profile
          </Button>
        </Cluster>

        <form onSubmit={(e) => e.preventDefault()}>
          <Stack gap="lg">
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                  This information is shown to your teammates.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Stack gap="md">
                  <InputField label="Name" name="name" autoComplete="name" required />
                  <InputField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                  <SelectField label="Role" description="Controls what you can edit.">
                    {({ controlId, describedBy, invalid }) => (
                      <Select aria-label="Role" name="role" value={role} onValueChange={setRole}>
                        <SelectTrigger
                          id={controlId}
                          aria-describedby={describedBy}
                          invalid={invalid}
                        >
                          <SelectValue placeholder="Choose a role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </SelectField>
                  <TextareaField
                    label="Bio"
                    name="bio"
                    rows={4}
                    maxLength={280}
                    showCounter
                  />
                  <Cluster justify="between" align="center" gap="md">
                    <Label htmlFor="settings-notifications">Email notifications</Label>
                    <Switch
                      id="settings-notifications"
                      name="notifications"
                      checked={notifications}
                      onCheckedChange={setNotifications}
                    />
                  </Cluster>
                  <Stack gap="sm">
                    <Cluster justify="between" align="center" gap="md">
                      <Label id="settings-volume-label">Volume</Label>
                      <Text as="span" tone="muted" size="2">
                        {volume[0]}%
                      </Text>
                    </Cluster>
                    <Slider
                      aria-labelledby="settings-volume-label"
                      name="volume"
                      value={volume}
                      onValueChange={setVolume}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </Stack>
                </Stack>
              </CardContent>
              <CardFooter>
                <Button type="submit">Save changes</Button>
                <Button type="reset" variant="outline">
                  Cancel
                </Button>
              </CardFooter>
            </Card>

            <Card variant="outline" className="settings-danger">
              <CardHeader>
                <CardTitle>Danger zone</CardTitle>
                <CardDescription>
                  Deleting your account removes all of your data. This cannot be undone.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      color="danger"
                      leftSection={<Icon icon={IconTrash} size="sm" />}
                    >
                      Delete account
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Your profile, projects and history will be permanently removed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button type="button" color="danger">
                          Delete account
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          </Stack>
        </form>
      </Stack>
    </Main>
  );
}
