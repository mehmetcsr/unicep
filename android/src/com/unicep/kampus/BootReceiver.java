package com.unicep.kampus;
import android.content.*;
import org.json.*;
import java.util.*;
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c,Intent i){if(!Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())&&!Intent.ACTION_TIME_CHANGED.equals(i.getAction())&&!Intent.ACTION_TIMEZONE_CHANGED.equals(i.getAction())&&!Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction()))return;for(Map.Entry<String,?> entry:c.getSharedPreferences("reminders",0).getAll().entrySet())try{JSONObject item=new JSONObject((String)entry.getValue());if(item.has("day")){ReminderReceiver.weekly(c,entry.getKey(),item.getString("title"),item.getInt("day"),item.getInt("start"),item.getInt("lead"));continue;}long at=item.getLong("at");if(at>System.currentTimeMillis())ReminderReceiver.schedule(c,entry.getKey(),item.getString("title"),at,false);else c.getSharedPreferences("reminders",0).edit().remove(entry.getKey()).apply();}catch(Exception ignored){}}
}
